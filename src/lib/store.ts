// App state: loaded from IndexedDB once at start-up, kept in memory, and written
// through on every change. Settings live in localStorage.
import { useSyncExternalStore } from 'react'
import { batch, emptyData, loadAll, replaceAll, saveSnapshot } from './db'
import { todayISO } from './date'
import { toast } from './toast'
import type { AppData, Collection, CollectionName, Note, Settings, TrainingLog, TrainingSession } from './types'
import { sanitizeData } from './validate'
import { nowISO, uid } from './util'

const SETTINGS_KEY = 'silat-knowledge:settings'
export const DEFAULT_SETTINGS: Settings = { theme: 'system', name: '', sound: true, vibration: true, weeklyGoal: 3, onboarded: false }
const MAX_PROGRESS = 5000

let data: AppData = emptyData()
let settings: Settings = DEFAULT_SETTINGS
let storageError = false
export let startupDropped = 0

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function cleanSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const s = { ...DEFAULT_SETTINGS }
  if (['system', 'light', 'dark'].includes(r.theme as string)) s.theme = r.theme as Settings['theme']
  if (typeof r.name === 'string') s.name = r.name.slice(0, 40)
  if (typeof r.sound === 'boolean') s.sound = r.sound
  if (typeof r.vibration === 'boolean') s.vibration = r.vibration
  if (Number.isInteger(r.weeklyGoal) && (r.weeklyGoal as number) >= 1 && (r.weeklyGoal as number) <= 6) s.weeklyGoal = r.weeklyGoal as number
  s.onboarded = r.onboarded === true
  return s
}

function readSettings(): Settings {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'))
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export async function initStore() {
  settings = readSettings()
  const raw = await loadAll()
  const res = sanitizeData(raw)
  data = res.data
  startupDropped = res.dropped
  // Ask the browser/WebView not to evict our storage under pressure (no-op where unsupported).
  navigator.storage?.persist?.().catch(() => {})
}

export const getData = () => data
export const getSettings = () => settings
export const useData = () => useSyncExternalStore(subscribe, () => data)
export const useSettings = () => useSyncExternalStore(subscribe, () => settings)
export const useStorageError = () => useSyncExternalStore(subscribe, () => storageError)

export function setSettings(patch: Partial<Settings>) {
  settings = { ...settings, ...patch }
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    /* settings are non-critical */
  }
  emit()
}

type Op = { c: CollectionName; put?: object[]; del?: string[] }

/** Apply ops to memory immediately, then persist them as one transaction. */
function commit(ops: Op[]): Promise<boolean> {
  const next = { ...data }
  for (const o of ops) {
    const list = next[o.c] as { id: string }[]
    const del = new Set(o.del ?? [])
    const put = new Map(((o.put ?? []) as { id: string }[]).map((r) => [r.id, r]))
    const updated = list.filter((r) => !del.has(r.id)).map((r) => put.get(r.id) ?? r)
    for (const [id, r] of put) if (!list.some((x) => x.id === id)) updated.push(r)
    ;(next as Record<CollectionName, unknown>)[o.c] = updated
  }
  data = next
  emit()
  return batch(ops).then(
    () => {
      if (storageError) {
        storageError = false
        emit()
      }
      return true
    },
    () => {
      storageError = true
      emit()
      toast('Could not save to device storage. Export a backup in Settings.', 'error')
      return false
    },
  )
}

function bumpActivity(field: 'views' | 'completed', by = 1): Op {
  const day = todayISO()
  const cur = data.activity.find((a) => a.id === day) ?? { id: day, views: 0, completed: 0 }
  return { c: 'activity', put: [{ ...cur, [field]: Math.max(0, cur[field] + by) }] }
}

// ---------- learning progress ----------

/** Opening a page records a view and marks it "in progress" unless already completed. */
export function recordView(articleId: string) {
  const now = nowISO()
  const cur = data.progress.find((p) => p.id === articleId)
  const rec = cur
    ? { ...cur, views: cur.views + 1, lastViewedAt: now, updatedAt: now }
    : { id: articleId, status: 'in_progress' as const, views: 1, firstViewedAt: now, lastViewedAt: now, completedAt: '', updatedAt: now }
  const ops: Op[] = [{ c: 'progress', put: [rec] }, bumpActivity('views')]
  // Keep the table bounded: drop the oldest in-progress records past the cap.
  if (!cur && data.progress.length >= MAX_PROGRESS) {
    const old = data.progress.filter((p) => p.status === 'in_progress').sort((a, b) => a.lastViewedAt.localeCompare(b.lastViewedAt))[0]
    if (old) ops.push({ c: 'progress', del: [old.id] })
  }
  return commit(ops)
}

export function setCompleted(articleId: string, done: boolean) {
  const now = nowISO()
  const cur = data.progress.find((p) => p.id === articleId) ?? { id: articleId, status: 'in_progress' as const, views: 0, firstViewedAt: now, lastViewedAt: now, completedAt: '', updatedAt: now }
  if ((cur.status === 'completed') === done) return Promise.resolve(true)
  const rec = { ...cur, status: done ? ('completed' as const) : ('in_progress' as const), completedAt: done ? now : '', updatedAt: now }
  return commit([{ c: 'progress', put: [rec] }, bumpActivity('completed', done ? 1 : 0)])
}

/** Remove an item from "recently viewed" / "in progress" without touching completion. */
export function forgetProgress(articleId: string) {
  const cur = data.progress.find((p) => p.id === articleId)
  if (!cur) return Promise.resolve(true)
  if (cur.status === 'completed') return commit([{ c: 'progress', put: [{ ...cur, lastViewedAt: '', updatedAt: nowISO() }] }])
  return commit([{ c: 'progress', del: [articleId] }])
}

export const clearRecent = () => commit([{ c: 'progress', put: data.progress.filter((p) => p.lastViewedAt).map((p) => ({ ...p, lastViewedAt: '' })) }])

// ---------- favorites ----------

export const isFavorite = (id: string) => data.favorites.some((f) => f.id === id)

/** Toggle. Saving an item twice is impossible: the item id is the record key. */
export function toggleFavorite(id: string): Promise<boolean> {
  if (isFavorite(id)) return commit([{ c: 'favorites', del: [id] }]).then(() => false)
  return commit([{ c: 'favorites', put: [{ id, createdAt: nowISO() }] }]).then(() => true)
}

// ---------- notes ----------

export function saveNote(n: Note) {
  const now = nowISO()
  return commit([{ c: 'notes', put: [{ ...n, createdAt: n.createdAt || now, updatedAt: now }] }])
}
export const deleteNote = (id: string) => commit([{ c: 'notes', del: [id] }])
export const putNote = (n: Note) => commit([{ c: 'notes', put: [n] }])

// ---------- collections ----------

export function saveCollection(c: Collection) {
  const now = nowISO()
  return commit([{ c: 'collections', put: [{ ...c, items: [...new Set(c.items)], createdAt: c.createdAt || now, updatedAt: now }] }])
}
export const deleteCollection = (id: string) => commit([{ c: 'collections', del: [id] }])

export function toggleInCollection(colId: string, itemId: string) {
  const c = data.collections.find((x) => x.id === colId)
  if (!c) return Promise.resolve(false)
  const items = c.items.includes(itemId) ? c.items.filter((i) => i !== itemId) : [...c.items, itemId]
  return commit([{ c: 'collections', put: [{ ...c, items, updatedAt: nowISO() }] }])
}

// ---------- training ----------

export function saveSession(s: TrainingSession) {
  const now = nowISO()
  return commit([{ c: 'sessions', put: [{ ...s, createdAt: s.createdAt || now, updatedAt: now }] }])
}

/** Deleting a session keeps its history; logs keep the name they were saved with. */
export const deleteSession = (id: string) => commit([{ c: 'sessions', del: [id] }])

export function duplicateSession(id: string) {
  const s = data.sessions.find((x) => x.id === id)
  if (!s) return Promise.resolve(null)
  const copy = { ...s, id: uid(), name: `${s.name} (copy)`.slice(0, 80), createdAt: '', exercises: s.exercises.map((e) => ({ ...e, key: uid() })) }
  return saveSession(copy).then(() => copy.id)
}

export const saveLog = (l: TrainingLog) => commit([{ c: 'logs', put: [{ ...l, createdAt: l.createdAt || nowISO() }] }])
export const deleteLog = (id: string) => commit([{ c: 'logs', del: [id] }])
export const putLog = (l: TrainingLog) => commit([{ c: 'logs', put: [l] }])

// ---------- whole-database operations ----------

export async function restoreData(next: AppData, reason: string) {
  await saveSnapshot(reason, data).catch(() => {})
  const prev = data
  data = next
  emit()
  try {
    await replaceAll(next)
    return true
  } catch {
    data = prev
    emit()
    return false
  }
}

export const clearAllData = () => restoreData(emptyData(), 'Before clearing all data')
