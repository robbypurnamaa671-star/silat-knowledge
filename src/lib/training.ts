import { articleById, TRAINING_CATEGORIES } from '../content'
import { buildSessionSteps, createRun, loadRun, saveRun, totalPlannedSec, type RunState } from './timer'
import type { SessionExercise, TrainingLog, TrainingSession } from './types'
import { nowISO, uid } from './util'

export const catTitle = (id: string) => TRAINING_CATEGORIES.find((c) => c.id === id)?.title ?? 'Training'

export function exerciseDefaults(exerciseId: string): SessionExercise {
  const a = articleById.get(exerciseId)
  const e = a?.exercise ?? { mode: 'time' as const, seconds: 30, reps: 10, sets: 1 }
  return { key: uid(), exerciseId, mode: e.mode, seconds: e.seconds, reps: e.reps, sets: e.sets }
}

export const plannedSec = (s: TrainingSession) => totalPlannedSec(buildSessionSteps(s))

/** Starter sessions users can copy. All solo, moderate, with warm-up and cool-down. */
export const TEMPLATES: Omit<TrainingSession, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Beginner fundamentals (about 15 min)',
    category: 'fundamentals',
    difficulty: 'beginner',
    restSec: 20,
    notes: 'Warm-up, stances, steps and a gentle cool-down.',
    exercises: ['ex-march', 'ex-joint-circles', 'ex-salute-posture', 'ex-stance-hold', 'ex-front-stance', 'ex-step-line', 'ex-single-leg', 'ex-breathing'].map(exerciseDefaults),
  },
  {
    name: 'Stance & footwork',
    category: 'footwork',
    difficulty: 'beginner',
    restSec: 30,
    notes: 'Focus on a stable landing in every stance.',
    exercises: ['ex-march', 'ex-joint-circles', 'ex-stance-transitions', 'ex-step-side', 'ex-pattern-triangle', 'ex-pivots', 'ex-full-stretch'].map(exerciseDefaults),
  },
  {
    name: 'Mobility & recovery',
    category: 'recovery',
    difficulty: 'beginner',
    restSec: 10,
    notes: 'A light day. Good between harder sessions.',
    exercises: ['ex-joint-circles', 'ex-spine', 'ex-hip-circles', 'ex-calf', 'ex-hamstring', 'ex-hip-stretch', 'ex-breathing'].map(exerciseDefaults),
  },
]

export function startSessionRun(s: TrainingSession): RunState {
  const run = createRun({ sessionId: s.id, name: s.name, category: s.category, steps: buildSessionSteps(s) })
  saveRun(run)
  return run
}

export const hasActiveRun = () => !!loadRun()

/** Turn a run into a history entry. */
export function runToLog(run: RunState, activeSec: number, completed: boolean, notes: string): TrainingLog {
  const exercises = [...new Set(run.completedExercises)]
  return {
    id: uid(),
    sessionId: run.sessionId,
    name: run.name,
    category: run.category,
    startedAt: run.startedAt,
    endedAt: nowISO(),
    activeSec: Math.round(activeSec),
    exercises,
    completed,
    notes: notes.slice(0, 2000),
    createdAt: nowISO(),
  }
}
