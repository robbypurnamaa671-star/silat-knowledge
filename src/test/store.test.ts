// @vitest-environment happy-dom
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

async function fresh() {
  vi.resetModules()
  const store = await import('../lib/store')
  await store.initStore()
  return store
}
async function restart() {
  ;(await (await import('../lib/db')).openDB()).close()
  return fresh()
}

describe('store + IndexedDB', () => {
  beforeEach(async () => {
    localStorage.clear()
    await new Promise<void>((r) => {
      const req = indexedDB.deleteDatabase('silat-knowledge')
      req.onsuccess = req.onerror = req.onblocked = () => r()
    })
  })

  it('persists progress, favorites, notes and sessions across a restart', async () => {
    let s = await fresh()
    await s.recordView('kd-depan')
    await s.recordView('kd-depan')
    await s.setCompleted('intro-what', true)
    expect(await s.toggleFavorite('leg-sabit')).toBe(true)
    await s.saveNote({ id: 'n', title: 'T', body: 'B', kind: 'note', link: { type: 'article', id: 'kd-depan' }, createdAt: '', updatedAt: '' })
    await s.saveSession({ id: 'x', name: 'S', category: 'stance', difficulty: 'beginner', restSec: 10, notes: '', exercises: [{ key: 'k', exerciseId: 'ex-squats', mode: 'reps', seconds: 30, reps: 10, sets: 2 }], createdAt: '', updatedAt: '' })
    s = await restart()
    const d = s.getData()
    expect(d.progress.find((p) => p.id === 'kd-depan')).toMatchObject({ status: 'in_progress', views: 2 })
    expect(d.progress.find((p) => p.id === 'intro-what')?.status).toBe('completed')
    expect(d.favorites.map((f) => f.id)).toEqual(['leg-sabit'])
    expect(d.notes[0].link).toEqual({ type: 'article', id: 'kd-depan' })
    expect(d.sessions[0].exercises[0].sets).toBe(2)
    expect(d.activity[0].views).toBe(2)
  })

  it('favorites never duplicate and toggle off', async () => {
    const s = await fresh()
    await s.toggleFavorite('g-jurus')
    await s.toggleFavorite('g-jurus')
    await s.toggleFavorite('g-jurus')
    expect(s.getData().favorites).toHaveLength(1)
    expect(await s.toggleFavorite('g-jurus')).toBe(false)
    expect(s.getData().favorites).toHaveLength(0)
  })

  it('edits and deletes notes; deleting a session keeps its logs', async () => {
    const s = await fresh()
    await s.saveNote({ id: 'n', title: 'A', body: '', kind: 'note', link: null, createdAt: '', updatedAt: '' })
    const created = s.getData().notes[0].createdAt
    await s.saveNote({ ...s.getData().notes[0], title: 'B' })
    expect(s.getData().notes[0]).toMatchObject({ title: 'B', createdAt: created })
    await s.deleteNote('n')
    expect(s.getData().notes).toHaveLength(0)
    await s.saveSession({ id: 'x', name: 'S', category: 'stance', difficulty: 'beginner', restSec: 10, notes: '', exercises: [], createdAt: '', updatedAt: '' })
    await s.saveLog({ id: 'l', sessionId: 'x', name: 'S', category: 'stance', startedAt: new Date().toISOString(), endedAt: new Date().toISOString(), activeSec: 60, exercises: [], completed: true, notes: '', createdAt: '' })
    await s.deleteSession('x')
    expect(s.getData().logs).toHaveLength(1)
  })

  it('collections add/remove items without duplicates', async () => {
    const s = await fresh()
    await s.saveCollection({ id: 'c', name: 'Kicks', description: '', items: ['leg-sabit', 'leg-sabit'], createdAt: '', updatedAt: '' })
    expect(s.getData().collections[0].items).toEqual(['leg-sabit'])
    await s.toggleInCollection('c', 'leg-depan')
    await s.toggleInCollection('c', 'leg-sabit')
    expect(s.getData().collections[0].items).toEqual(['leg-depan'])
  })

  it('restore and clear keep safety copies', async () => {
    const s = await fresh()
    await s.toggleFavorite('kd-depan')
    const db = await import('../lib/db')
    await s.restoreData({ ...db.emptyData(), notes: [{ id: 'z', title: 'Z', body: '', kind: 'note', link: null, createdAt: 'x', updatedAt: 'x' }] }, 'test')
    expect(s.getData().favorites).toHaveLength(0)
    expect(s.getData().notes).toHaveLength(1)
    await s.clearAllData()
    expect(s.getData().notes).toHaveLength(0)
    const snaps = await db.listSnapshots()
    expect(snaps).toHaveLength(2)
    expect(snaps.some((x) => x.data.favorites.length === 1)).toBe(true)
    const s2 = await restart()
    expect(s2.getData().notes).toHaveLength(0)
  })

  it('settings are validated', async () => {
    localStorage.setItem('silat-knowledge:settings', JSON.stringify({ theme: 'neon', weeklyGoal: 40, sound: false, name: 'x'.repeat(99) }))
    const s = await fresh()
    expect(s.getSettings()).toMatchObject({ theme: 'system', weeklyGoal: 3, sound: false })
    expect(s.getSettings().name.length).toBe(40)
  })
})
