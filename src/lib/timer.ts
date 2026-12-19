// Training timer engine. Pure functions over a serializable state, driven by wall-clock
// timestamps so it stays correct when the WebView throttles timers in the background.
// The state is saved to localStorage so an interrupted session can be resumed or saved.
import { articleById } from '../content'
import type { TrainingSession } from './types'

export interface Step {
  type: 'work' | 'rest'
  exerciseId: string // '' for plain timer rounds and rest
  label: string
  mode: 'time' | 'reps'
  seconds: number
  reps: number
  set: number
  sets: number
  round: number // 1-based work-step counter
}

export interface RunState {
  v: 1
  sessionId: string // '' for the simple interval timer
  name: string
  category: string
  steps: Step[]
  index: number
  startedAt: string
  /** ms timestamp when the current running segment started; null while paused. */
  segStart: number | null
  /** ms spent in the current step before the running segment. */
  stepElapsed: number
  /** total ms of active (not paused) time. */
  activeMs: number
  lastTick: number
  done: boolean
  completedExercises: string[]
}

export function buildSessionSteps(s: TrainingSession): Step[] {
  const steps: Step[] = []
  let round = 0
  s.exercises.forEach((e) => {
    const title = articleById.get(e.exerciseId)?.title ?? 'Exercise'
    for (let i = 1; i <= e.sets; i++) {
      if (steps.length && s.restSec > 0) steps.push({ type: 'rest', exerciseId: '', label: 'Rest', mode: 'time', seconds: s.restSec, reps: 0, set: 0, sets: 0, round })
      round++
      steps.push({ type: 'work', exerciseId: e.exerciseId, label: title, mode: e.mode, seconds: e.seconds, reps: e.reps, set: i, sets: e.sets, round })
    }
  })
  return steps
}

export function buildIntervalSteps(workSec: number, restSec: number, rounds: number): Step[] {
  const steps: Step[] = []
  for (let r = 1; r <= rounds; r++) {
    steps.push({ type: 'work', exerciseId: '', label: `Round ${r}`, mode: 'time', seconds: workSec, reps: 0, set: r, sets: rounds, round: r })
    if (r < rounds && restSec > 0) steps.push({ type: 'rest', exerciseId: '', label: 'Rest', mode: 'time', seconds: restSec, reps: 0, set: 0, sets: 0, round: r })
  }
  return steps
}

export function totalPlannedSec(steps: Step[]): number {
  // reps steps are estimated at 3 s per rep for planning only
  return steps.reduce((n, s) => n + (s.mode === 'time' ? s.seconds : s.reps * 3), 0)
}

export function createRun(o: { sessionId: string; name: string; category: string; steps: Step[] }, now = Date.now()): RunState {
  return { v: 1, ...o, index: 0, startedAt: new Date(now).toISOString(), segStart: null, stepElapsed: 0, activeMs: 0, lastTick: now, done: false, completedExercises: [] }
}

export const isRunning = (s: RunState) => s.segStart !== null && !s.done
export const current = (s: RunState): Step | undefined => s.steps[s.index]

/** ms spent in the current step. */
export function stepElapsed(s: RunState, now = Date.now()): number {
  return s.stepElapsed + (s.segStart !== null ? Math.max(0, now - s.segStart) : 0)
}

/** ms left in a timed step (never negative). */
export function remaining(s: RunState, now = Date.now()): number {
  const st = current(s)
  if (!st || st.mode !== 'time') return 0
  return Math.max(0, st.seconds * 1000 - stepElapsed(s, now))
}

export function activeMs(s: RunState, now = Date.now()): number {
  return s.activeMs + (s.segStart !== null ? Math.max(0, now - s.segStart) : 0)
}

export function start(s: RunState, now = Date.now()): RunState {
  if (s.done || s.segStart !== null) return s
  return { ...s, segStart: now, lastTick: now }
}

export function pause(s: RunState, now = Date.now()): RunState {
  if (s.segStart === null) return s
  const d = Math.max(0, now - s.segStart)
  return { ...s, segStart: null, stepElapsed: s.stepElapsed + d, activeMs: s.activeMs + d, lastTick: now }
}

/** Move to the next step (or finish). Keeps running/paused state. */
export function next(s: RunState, now = Date.now()): RunState {
  const wasRunning = s.segStart !== null
  const p = pause(s, now)
  const st = current(p)
  const completedExercises = st && st.type === 'work' && st.exerciseId && !p.completedExercises.includes(st.exerciseId) ? [...p.completedExercises, st.exerciseId] : p.completedExercises
  if (p.index >= p.steps.length - 1) return { ...p, completedExercises, done: true, index: p.steps.length - 1 }
  return { ...p, completedExercises, index: p.index + 1, stepElapsed: 0, segStart: wasRunning ? now : null }
}

export function prev(s: RunState, now = Date.now()): RunState {
  const wasRunning = s.segStart !== null
  const p = pause(s, now)
  return { ...p, index: Math.max(0, p.index - 1), stepElapsed: 0, segStart: wasRunning ? now : null, done: false }
}

/** Restart the current step's countdown. */
export function resetStep(s: RunState, now = Date.now()): RunState {
  const wasRunning = s.segStart !== null
  const p = pause(s, now)
  return { ...p, stepElapsed: 0, segStart: wasRunning ? now : null }
}

/**
 * Advance through any timed steps that have finished. Returns the new state and how many
 * step boundaries were crossed (for alerts). Reps steps wait for the user.
 */
export function tick(s: RunState, now = Date.now()): { state: RunState; crossed: number; finished: boolean } {
  let st = s
  let crossed = 0
  while (!st.done && st.segStart !== null) {
    const step = current(st)
    if (!step || step.mode !== 'time') break
    const over = stepElapsed(st, now) - step.seconds * 1000
    if (over < 0) break
    // finish this step exactly at its end time, carry the overflow into the next one
    const endAt = now - over
    st = next(st, endAt)
    crossed++
    if (!st.done && st.segStart !== null) st = { ...st, segStart: endAt }
  }
  return { state: { ...st, lastTick: now }, crossed, finished: st.done && !s.done }
}

/** After the app was closed, treat the run as paused at the last moment we know it was alive. */
export function recover(s: RunState): RunState {
  if (s.segStart === null || s.done) return s
  return pause(s, Math.max(s.segStart, s.lastTick))
}

// ---------- persistence ----------
const KEY = 'silat-knowledge:active-run'

export function saveRun(s: RunState | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s))
    else localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

export function loadRun(): RunState | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!raw || raw.v !== 1 || !Array.isArray(raw.steps) || !raw.steps.length || typeof raw.index !== 'number') return null
    if (raw.index < 0 || raw.index >= raw.steps.length) return null
    return raw as RunState
  } catch {
    return null
  }
}

export function fmtClock(ms: number): string {
  const total = Math.ceil(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function fmtDuration(sec: number): string {
  if (sec < 60) return `${Math.round(sec)} s`
  const m = Math.round(sec / 60)
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim()
}
