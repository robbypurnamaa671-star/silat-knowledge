// Learning progress, streaks, achievements and recommendations, all derived from stored data.
import { ARTICLES, FUNDAMENTAL_IDS, LEARNABLE, articleById, articlesIn } from '../content'
import { addDays, todayISO, toISODate } from './date'
import type { AppData, Article } from './types'

export const completedSet = (d: AppData) => new Set(d.progress.filter((p) => p.status === 'completed').map((p) => p.id))

export function catProgress(d: AppData, cat: string) {
  const items = articlesIn(cat)
  const done = completedSet(d)
  const n = items.filter((a) => done.has(a.id)).length
  return { done: n, total: items.length, pct: items.length ? Math.round((n / items.length) * 100) : 0 }
}

export function overallProgress(d: AppData) {
  const done = completedSet(d)
  const n = LEARNABLE.filter((a) => done.has(a.id)).length
  return { done: n, total: LEARNABLE.length, pct: Math.round((n / LEARNABLE.length) * 100) }
}

/** Recently viewed content (most recent first); ids no longer in the app are skipped. */
export function recentlyViewed(d: AppData, limit = 10): Article[] {
  return d.progress
    .filter((p) => p.lastViewedAt && articleById.has(p.id))
    .sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt))
    .slice(0, limit)
    .map((p) => articleById.get(p.id)!)
}

export function inProgress(d: AppData): Article[] {
  return d.progress
    .filter((p) => p.status === 'in_progress' && articleById.has(p.id) && articleById.get(p.id)!.kind !== 'exercise')
    .sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt))
    .map((p) => articleById.get(p.id)!)
}

/** What to continue: the latest opened, unfinished lesson; else the next fundamentals lesson. */
export function continueLearning(d: AppData): { article: Article; reason: 'resume' | 'next' | 'start' } | null {
  const resume = inProgress(d)[0]
  if (resume) return { article: resume, reason: 'resume' }
  const done = completedSet(d)
  const next = FUNDAMENTAL_IDS.find((id) => !done.has(id))
  if (next) return { article: articleById.get(next)!, reason: done.size ? 'next' : 'start' }
  const any = LEARNABLE.find((a) => !done.has(a.id))
  return any ? { article: any, reason: 'next' } : null
}

/** Days with any learning or training activity. */
export function activeDays(d: AppData): Set<string> {
  const s = new Set<string>()
  for (const a of d.activity) if (a.views > 0 || a.completed > 0) s.add(a.id)
  for (const l of d.logs) s.add(toISODate(new Date(l.startedAt)))
  return s
}

/** Consecutive active days ending today (or yesterday, so the streak survives until today ends). */
export function learningStreak(d: AppData, today = todayISO()): number {
  const days = activeDays(d)
  let cur = days.has(today) ? today : addDays(today, -1)
  let n = 0
  while (days.has(cur)) {
    n++
    cur = addDays(cur, -1)
  }
  return n
}

export function bestStreak(d: AppData): number {
  const days = [...activeDays(d)].sort()
  let best = 0
  let run = 0
  let prev = ''
  for (const day of days) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1
    best = Math.max(best, run)
    prev = day
  }
  return best
}

export interface Achievement {
  id: string
  title: string
  text: string
  have: number
  need: number
  done: boolean
}

export function achievements(d: AppData): Achievement[] {
  const done = completedSet(d)
  const viewed = new Set(d.progress.map((p) => p.id))
  const count = (pred: (a: Article) => boolean, set: Set<string>) => ARTICLES.filter((a) => pred(a) && set.has(a.id)).length
  const logs = d.logs.filter((l) => l.completed).length
  const terms = d.favorites.filter((f) => f.id.startsWith('g-')).length
  const list: Omit<Achievement, 'done'>[] = [
    { id: 'first-lesson', title: 'First Lesson Completed', text: 'Mark any lesson as completed.', have: Math.min(1, done.size), need: 1 },
    { id: 'fundamentals', title: 'Silat Fundamentals Completed', text: 'Complete every lesson in Introduction, Basic principles and Vocabulary.', have: FUNDAMENTAL_IDS.filter((i) => done.has(i)).length, need: FUNDAMENTAL_IDS.length },
    { id: 'first-training', title: 'First Training Session', text: 'Finish one training session.', have: Math.min(1, logs), need: 1 },
    { id: 'seven-training', title: 'Seven Training Sessions', text: 'Finish seven training sessions, at your own pace.', have: Math.min(7, logs), need: 7 },
    { id: 'technique-explorer', title: 'Technique Explorer', text: 'Open 10 technique, stance or footwork pages.', have: Math.min(10, count((a) => ['technique', 'stance', 'footwork'].includes(a.kind), viewed)), need: 10 },
    { id: 'history', title: 'History Enthusiast', text: 'Complete 5 pages on history, culture or styles.', have: Math.min(5, count((a) => ['culture', 'style'].includes(a.kind), done)), need: 5 },
    { id: 'safety', title: 'Safety First', text: 'Complete every page of the Safety guide.', have: count((a) => a.kind === 'safety', done), need: articlesIn('safety').length },
    { id: 'words', title: 'Word Collector', text: 'Save 5 glossary terms.', have: Math.min(5, terms), need: 5 },
    { id: 'note', title: 'Reflective Learner', text: 'Write your first personal note.', have: Math.min(1, d.notes.length), need: 1 },
    { id: 'streak', title: 'Seven-Day Learning Streak', text: 'Learn or train on seven days in a row.', have: Math.min(7, bestStreak(d)), need: 7 },
  ]
  return list.map((a) => ({ ...a, done: a.have >= a.need }))
}

/** Related content recommendations from tags of recently viewed and saved items. */
export function recommendations(d: AppData, limit = 6): Article[] {
  const done = completedSet(d)
  const seedIds = [...recentlyViewed(d, 8).map((a) => a.id), ...d.favorites.map((f) => f.id)]
  const seeds = seedIds.map((i) => articleById.get(i)).filter((a): a is Article => !!a)
  if (!seeds.length) return []
  const weight = new Map<string, number>()
  for (const s of seeds) {
    for (const t of s.tags) weight.set(t, (weight.get(t) ?? 0) + 1)
    for (const r of s.related) weight.set(`#${r}`, (weight.get(`#${r}`) ?? 0) + 3)
  }
  const seen = new Set(seedIds)
  return LEARNABLE.filter((a) => !seen.has(a.id) && !done.has(a.id))
    .map((a) => ({ a, s: a.tags.reduce((n, t) => n + (weight.get(t) ?? 0), 0) + (weight.get(`#${a.id}`) ?? 0) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s)
    .slice(0, limit)
    .map((x) => x.a)
}
