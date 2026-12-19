// Training statistics from stored logs. Nothing here is estimated or invented.
import { addDays, parseDate, todayISO, toISODate } from './date'
import type { TrainingLog } from './types'

const dayOf = (l: TrainingLog) => toISODate(new Date(l.startedAt))

/** Monday of the week containing iso. */
export function weekStart(iso: string): string {
  const d = parseDate(iso)
  const dow = (d.getDay() + 6) % 7
  return addDays(iso, -dow)
}

export function lastNDays(logs: TrainingLog[], n: number, today = todayISO()) {
  const out: { day: string; minutes: number; sessions: number }[] = []
  for (let i = n - 1; i >= 0; i--) {
    const day = addDays(today, -i)
    const ls = logs.filter((l) => dayOf(l) === day)
    out.push({ day, minutes: Math.round(ls.reduce((s, l) => s + l.activeSec, 0) / 6) / 10, sessions: ls.length })
  }
  return out
}

export function thisWeek(logs: TrainingLog[], today = todayISO()) {
  const start = weekStart(today)
  const ls = logs.filter((l) => dayOf(l) >= start && dayOf(l) <= today)
  return { sessions: ls.length, days: new Set(ls.map(dayOf)).size, minutes: Math.round(ls.reduce((s, l) => s + l.activeSec, 0) / 60) }
}

export function lastNMonths(logs: TrainingLog[], n: number, today = todayISO()) {
  const t = parseDate(today)
  const out: { key: string; label: string; sessions: number; minutes: number }[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(t.getFullYear(), t.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const ls = logs.filter((l) => dayOf(l).startsWith(key))
    out.push({ key, label: d.toLocaleString('en-GB', { month: 'short' }), sessions: ls.length, minutes: Math.round(ls.reduce((s, l) => s + l.activeSec, 0) / 60) })
  }
  return out
}

export function totals(logs: TrainingLog[]) {
  const ex = new Map<string, number>()
  for (const l of logs) for (const e of l.exercises) ex.set(e, (ex.get(e) ?? 0) + 1)
  return {
    sessions: logs.length,
    completed: logs.filter((l) => l.completed).length,
    minutes: Math.round(logs.reduce((s, l) => s + l.activeSec, 0) / 60),
    days: new Set(logs.map(dayOf)).size,
    topExercises: [...ex.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5),
  }
}

/** Average sessions per week over the last 4 weeks (frequency). */
export function weeklyFrequency(logs: TrainingLog[], today = todayISO()) {
  const from = addDays(today, -27)
  return Math.round((logs.filter((l) => dayOf(l) >= from && dayOf(l) <= today).length / 4) * 10) / 10
}
