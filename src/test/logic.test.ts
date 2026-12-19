import { describe, expect, it } from 'vitest'
import * as T from '../lib/timer'
import { contentDocs, noteDocs, norm, search, suggest } from '../lib/search'
import { achievements, bestStreak, continueLearning, learningStreak, recommendations } from '../lib/progress'
import { lastNDays, lastNMonths, thisWeek, weekStart } from '../lib/stats'
import { parseBackup, sanitizeData, makeBackup } from '../lib/validate'
import { emptyData } from '../lib/db'
import type { AppData, TrainingLog, TrainingSession } from '../lib/types'

const session: TrainingSession = {
  id: 's', name: 'Test', category: 'stance', difficulty: 'beginner', restSec: 10, notes: '', createdAt: '', updatedAt: '',
  exercises: [
    { key: 'a', exerciseId: 'ex-stance-hold', mode: 'time', seconds: 30, reps: 0, sets: 2 },
    { key: 'b', exerciseId: 'ex-squats', mode: 'reps', seconds: 0, reps: 10, sets: 1 },
  ],
}

describe('timer engine', () => {
  it('builds steps with rest between sets and exercises, not at the end', () => {
    const steps = T.buildSessionSteps(session)
    expect(steps.map((s) => s.type)).toEqual(['work', 'rest', 'work', 'rest', 'work'])
    expect(steps.filter((s) => s.type === 'work').map((s) => s.round)).toEqual([1, 2, 3])
    expect(T.buildIntervalSteps(60, 30, 3).map((s) => s.type)).toEqual(['work', 'rest', 'work', 'rest', 'work'])
    expect(T.buildIntervalSteps(60, 0, 2).map((s) => s.type)).toEqual(['work', 'work'])
  })

  it('counts down, pauses, and auto-advances across steps using wall-clock time', () => {
    let r = T.createRun({ sessionId: 's', name: 'Test', category: 'stance', steps: T.buildSessionSteps(session) }, 0)
    r = T.start(r, 1000)
    expect(T.remaining(r, 11000)).toBe(20000)
    r = T.pause(r, 11000)
    expect(T.remaining(r, 99999)).toBe(20000) // paused: no time passes
    r = T.start(r, 100000)
    // 20 s finishes the work step, then 10 s rest, then 5 s into set 2
    const res = T.tick(r, 135000)
    expect(res.crossed).toBe(2)
    expect(res.state.index).toBe(2)
    expect(T.remaining(res.state, 135000)).toBe(25000)
    expect(T.activeMs(res.state, 135000)).toBe(45000)
    expect(res.state.completedExercises).toEqual(['ex-stance-hold'])
  })

  it('waits on reps steps and finishes at the end', () => {
    let r = T.createRun({ sessionId: 's', name: 'Test', category: 'stance', steps: T.buildSessionSteps(session) }, 0)
    r = T.start(r, 0)
    const res = T.tick(r, 1_000_000) // long after: stops at the reps step
    expect(T.current(res.state)!.mode).toBe('reps')
    expect(res.state.done).toBe(false)
    const fin = T.next(res.state, 1_000_100)
    expect(fin.done).toBe(true)
    expect(fin.completedExercises).toEqual(['ex-stance-hold', 'ex-squats'])
  })

  it('recovers an interrupted run as paused at the last tick', () => {
    let r = T.createRun({ sessionId: '', name: 'Interval timer', category: 'stance', steps: T.buildIntervalSteps(60, 0, 1) }, 0)
    r = T.start(r, 0)
    r = { ...r, lastTick: 20000 }
    const rec = T.recover(r)
    expect(T.isRunning(rec)).toBe(false)
    expect(T.remaining(rec, 9e9)).toBe(40000)
  })

  it('formats clock and durations', () => {
    expect(T.fmtClock(61000)).toBe('1:01')
    expect(T.fmtClock(500)).toBe('0:01')
    expect(T.fmtDuration(45)).toBe('45 s')
    expect(T.fmtDuration(3900)).toBe('1 h 5 min')
  })
})

describe('search', () => {
  it('normalizes hyphens and accents', () => {
    expect(norm('Kuda-Kuda Dépan')).toBe('kuda kuda depan')
  })
  it('finds content by title, alternative name, and spelling variants', () => {
    const docs = contentDocs()
    expect(search('kuda kuda depan', docs)[0].doc.id).toBe('kd-depan')
    expect(search('front stance', docs)[0].doc.id).toBe('kd-depan')
    expect(search('sabit', docs)[0].doc.id).toBe('g-sabit')
    expect(search('silek', docs).some((r) => r.doc.id === 'style-minang')).toBe(true)
    expect(search('Cimande', docs)[0].doc.id).toBe('style-cimande')
    expect(search('zzqx', docs)).toEqual([])
  })
  it('filters by type and requires every word', () => {
    const docs = contentDocs()
    expect(search('tendangan', docs, ['term']).every((r) => r.doc.type === 'term')).toBe(true)
    expect(search('kick zzqx', docs)).toEqual([])
  })
  it('includes notes and suggests titles', () => {
    const docs = [...contentDocs(), ...noteDocs([{ id: 'n1', title: 'Guru correction', body: 'Keep the elbow in', kind: 'note', link: null, createdAt: '', updatedAt: '' }])]
    expect(search('elbow in', docs, ['note'])[0].doc.id).toBe('n1')
    expect(suggest('tang', docs).map((d) => d.title)).toContain('Tangkisan')
  })
})

const log = (id: string, day: string, min: number, completed = true): TrainingLog => ({
  id, sessionId: '', name: 'x', category: 'stance', startedAt: new Date(`${day}T10:00:00`).toISOString(), endedAt: '', activeSec: min * 60, exercises: ['ex-squats'], completed, notes: '', createdAt: '',
})

describe('progress and stats', () => {
  const data = (): AppData => ({ ...emptyData() })
  it('continue learning starts with the first fundamentals lesson, then resumes', () => {
    const d = data()
    expect(continueLearning(d)?.article.id).toBe('intro-what')
    d.progress.push({ id: 'kd-depan', status: 'in_progress', views: 1, firstViewedAt: '2026-01-01T00:00:00Z', lastViewedAt: '2026-01-01T00:00:00Z', completedAt: '', updatedAt: '' })
    expect(continueLearning(d)).toMatchObject({ reason: 'resume', article: { id: 'kd-depan' } })
  })
  it('computes streaks from learning activity and training', () => {
    const d = data()
    d.activity = [
      { id: '2026-03-08', views: 2, completed: 0 },
      { id: '2026-03-09', views: 0, completed: 1 },
    ]
    d.logs = [log('l', '2026-03-10', 20)]
    expect(learningStreak(d, '2026-03-10')).toBe(3)
    expect(learningStreak(d, '2026-03-11')).toBe(3) // yesterday still counts
    expect(learningStreak(d, '2026-03-12')).toBe(0)
    expect(bestStreak(d)).toBe(3)
  })
  it('achievements reflect stored data', () => {
    const d = data()
    d.logs = Array.from({ length: 7 }, (_, i) => log(`l${i}`, `2026-03-0${i + 1}`, 10))
    const a = Object.fromEntries(achievements(d).map((x) => [x.id, x.done]))
    expect(a['first-training']).toBe(true)
    expect(a['seven-training']).toBe(true)
    expect(a['first-lesson']).toBe(false)
  })
  it('recommends related, unseen content', () => {
    const d = data()
    d.progress.push({ id: 'leg-sabit', status: 'in_progress', views: 1, firstViewedAt: 'x', lastViewedAt: '2026-01-01T00:00:00Z', completedAt: '', updatedAt: '' })
    const r = recommendations(d).map((a) => a.id)
    expect(r.length).toBeGreaterThan(0)
    expect(r).not.toContain('leg-sabit')
    expect(r).toContain('leg-concepts')
  })
  it('training stats use real logs only', () => {
    const logs = [log('a', '2026-03-09', 20), log('b', '2026-03-09', 10), log('c', '2026-03-11', 15, false), log('d', '2026-01-15', 30)]
    expect(weekStart('2026-03-11')).toBe('2026-03-09')
    expect(thisWeek(logs, '2026-03-11')).toEqual({ sessions: 3, days: 2, minutes: 45 })
    const week = lastNDays(logs, 7, '2026-03-11')
    expect(week.at(-1)).toEqual({ day: '2026-03-11', minutes: 15, sessions: 1 })
    expect(week.find((d) => d.day === '2026-03-09')).toEqual({ day: '2026-03-09', minutes: 30, sessions: 2 })
    expect(lastNMonths(logs, 3, '2026-03-11').map((m) => m.sessions)).toEqual([1, 0, 3])
  })
})

describe('validation and backups', () => {
  it('repairs or drops bad records and de-duplicates', () => {
    const { data, dropped } = sanitizeData({
      favorites: [{ id: 'kd-depan', createdAt: '2026-01-01T00:00:00Z' }, { id: 'kd-depan' }, { nope: 1 }, 'x'],
      notes: [{ id: 'n', title: '', body: '' }, { id: 'n2', title: 'Ok', body: 'x'.repeat(20000) }],
      sessions: [{ id: 's', name: 'S', exercises: [{ exerciseId: 'ex-squats', seconds: 99999, sets: -3 }], restSec: 'x' }],
      logs: [{ id: 'l' }],
    })
    expect(data.favorites).toHaveLength(1)
    expect(data.notes).toHaveLength(1)
    expect(data.notes[0].body.length).toBe(10000)
    expect(data.sessions[0].exercises[0]).toMatchObject({ seconds: 3600, sets: 1 })
    expect(data.sessions[0].restSec).toBe(30)
    expect(data.logs).toHaveLength(0)
    expect(dropped).toBe(4)
  })
  it('round-trips a backup and rejects invalid files', () => {
    const d = { ...emptyData(), favorites: [{ id: 'g-jurus', createdAt: '2026-01-01T00:00:00Z' }] }
    const parsed = parseBackup(JSON.stringify(makeBackup(d, { theme: 'dark' })))
    expect(parsed.data.favorites).toEqual(d.favorites)
    expect(() => parseBackup('not json')).toThrow(/not valid JSON/)
    expect(() => parseBackup('{"app":"other","version":1,"data":{}}')).toThrow(/not a Silat Knowledge backup/)
    expect(() => parseBackup('{"app":"silat-knowledge","version":99,"data":{}}')).toThrow(/newer version/)
    expect(() => parseBackup('{"app":"silat-knowledge","version":1}')).toThrow(/no data/)
  })
})
