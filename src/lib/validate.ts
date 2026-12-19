// Checks every record loaded from storage or a backup file. Bad fields are repaired
// where that is safe; records that cannot be repaired are dropped and counted.
import { isISODate } from './date'
import type { AppData, Collection, DayActivity, Difficulty, Favorite, Note, ProgressRec, SessionExercise, TrainingLog, TrainingSession } from './types'

type Raw = Record<string, unknown>
const isObj = (v: unknown): v is Raw => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown, max = 20000) => (typeof v === 'string' ? v.slice(0, max) : '')
const id = (v: unknown) => (typeof v === 'string' && v.trim() && v.length <= 120 ? v : null)
const iso = (v: unknown) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : '')
const int = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d)
const DIFFS: Difficulty[] = ['beginner', 'intermediate', 'advanced']

export const LIMITS = {
  noteTitle: 120,
  noteBody: 10000,
  sessionName: 80,
  sessionNotes: 2000,
  maxExercises: 30,
  seconds: [5, 3600] as const,
  reps: [1, 500] as const,
  sets: [1, 20] as const,
  rest: [0, 600] as const,
}

function progress(r: Raw): ProgressRec | null {
  const i = id(r.id)
  if (!i) return null
  const status = r.status === 'completed' ? 'completed' : 'in_progress'
  const last = iso(r.lastViewedAt) || iso(r.updatedAt)
  return {
    id: i,
    status,
    views: int(r.views, 0, 1e6, 0),
    firstViewedAt: iso(r.firstViewedAt) || last,
    lastViewedAt: last,
    completedAt: status === 'completed' ? iso(r.completedAt) || last : '',
    updatedAt: iso(r.updatedAt) || last,
  }
}

function favorite(r: Raw): Favorite | null {
  const i = id(r.id)
  return i ? { id: i, createdAt: iso(r.createdAt) || new Date(0).toISOString() } : null
}

function note(r: Raw): Note | null {
  const i = id(r.id)
  if (!i) return null
  const title = str(r.title, LIMITS.noteTitle)
  const body = str(r.body, LIMITS.noteBody)
  if (!title.trim() && !body.trim()) return null
  let link: Note['link'] = null
  if (isObj(r.link) && ['article', 'term', 'session', 'log'].includes(r.link.type as string) && id(r.link.id)) link = { type: r.link.type as never, id: r.link.id as string }
  const created = iso(r.createdAt) || new Date(0).toISOString()
  return { id: i, title, body, kind: r.kind === 'observation' ? 'observation' : 'note', link, createdAt: created, updatedAt: iso(r.updatedAt) || created }
}

function collection(r: Raw): Collection | null {
  const i = id(r.id)
  const name = str(r.name, 60).trim()
  if (!i || !name) return null
  const items = Array.isArray(r.items) ? [...new Set(r.items.filter((x): x is string => !!id(x)))] : []
  const created = iso(r.createdAt) || new Date(0).toISOString()
  return { id: i, name, description: str(r.description, 300), items, createdAt: created, updatedAt: iso(r.updatedAt) || created }
}

function sessionEx(r: unknown, n: number): SessionExercise | null {
  if (!isObj(r) || !id(r.exerciseId)) return null
  return {
    key: id(r.key) ?? `k${n}`,
    exerciseId: r.exerciseId as string,
    mode: r.mode === 'reps' ? 'reps' : 'time',
    seconds: int(r.seconds, LIMITS.seconds[0], LIMITS.seconds[1], 30),
    reps: int(r.reps, LIMITS.reps[0], LIMITS.reps[1], 10),
    sets: int(r.sets, LIMITS.sets[0], LIMITS.sets[1], 1),
  }
}

function session(r: Raw): TrainingSession | null {
  const i = id(r.id)
  const name = str(r.name, LIMITS.sessionName).trim()
  if (!i || !name) return null
  const exercises = (Array.isArray(r.exercises) ? r.exercises : []).slice(0, LIMITS.maxExercises).map(sessionEx).filter((x): x is SessionExercise => !!x)
  const created = iso(r.createdAt) || new Date(0).toISOString()
  return {
    id: i,
    name,
    category: str(r.category, 40) || 'fundamentals',
    difficulty: DIFFS.includes(r.difficulty as Difficulty) ? (r.difficulty as Difficulty) : 'beginner',
    exercises,
    restSec: int(r.restSec, LIMITS.rest[0], LIMITS.rest[1], 30),
    notes: str(r.notes, LIMITS.sessionNotes),
    createdAt: created,
    updatedAt: iso(r.updatedAt) || created,
  }
}

function log(r: Raw): TrainingLog | null {
  const i = id(r.id)
  const started = iso(r.startedAt)
  if (!i || !started) return null
  return {
    id: i,
    sessionId: str(r.sessionId, 120),
    name: str(r.name, LIMITS.sessionName) || 'Training',
    category: str(r.category, 40) || 'fundamentals',
    startedAt: started,
    endedAt: iso(r.endedAt) || started,
    activeSec: int(r.activeSec, 0, 24 * 3600, 0),
    exercises: Array.isArray(r.exercises) ? r.exercises.filter((x): x is string => !!id(x)).slice(0, 200) : [],
    completed: r.completed !== false,
    notes: str(r.notes, LIMITS.sessionNotes),
    createdAt: iso(r.createdAt) || started,
  }
}

function activity(r: Raw): DayActivity | null {
  return isISODate(r.id) ? { id: r.id, views: int(r.views, 0, 1e6, 0), completed: int(r.completed, 0, 1e6, 0) } : null
}

const CHECKS: { [K in keyof AppData]: (r: Raw) => AppData[K][number] | null } = {
  progress,
  favorites: favorite,
  notes: note,
  collections: collection,
  sessions: session,
  logs: log,
  activity,
}

/** Sanitize raw data. Duplicate ids keep the last record. */
export function sanitizeData(raw: unknown): { data: AppData; dropped: number } {
  const src = isObj(raw) ? raw : {}
  let dropped = 0
  const out = {} as AppData
  for (const key of Object.keys(CHECKS) as (keyof AppData)[]) {
    const list = Array.isArray(src[key]) ? (src[key] as unknown[]) : []
    const map = new Map<string, unknown>()
    for (const r of list) {
      const v = isObj(r) ? CHECKS[key](r) : null
      if (v) map.set((v as { id: string }).id, v)
      else dropped++
    }
    ;(out as unknown as Record<string, unknown>)[key] = [...map.values()]
  }
  return { data: out, dropped }
}

// ---------- backup files ----------

export const BACKUP_APP = 'silat-knowledge'
export const BACKUP_VERSION = 1

export interface BackupFile {
  app: string
  version: number
  exportedAt: string
  data: AppData
  settings?: unknown
}

export function makeBackup(data: AppData, settings: unknown): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data, settings }
}

/** Parse a backup file. Throws a readable Error when the file cannot be used. */
export function parseBackup(text: string): { data: AppData; dropped: number; exportedAt: string; settings: unknown } {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error('This file is not valid JSON.')
  }
  if (!isObj(json) || json.app !== BACKUP_APP) throw new Error('This is not a Silat Knowledge backup file.')
  if (typeof json.version !== 'number' || json.version > BACKUP_VERSION) throw new Error('This backup was made by a newer version of the app. Update the app first.')
  if (!isObj(json.data)) throw new Error('The backup file has no data section.')
  const { data, dropped } = sanitizeData(json.data)
  return { data, dropped, exportedAt: iso(json.exportedAt), settings: json.settings }
}

export const countRecords = (d: AppData) => Object.values(d).reduce((n, l) => n + l.length, 0)
