import { BookOpen, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Vibrate, Volume2, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Empty, IconButton, Label, Page, ProgressBar, Sheet, TextArea } from '../components/ui'
import { articleById } from '../content'
import { alert, unlockAudio } from '../lib/alerts'
import { useBackHandler } from '../lib/back'
import { saveLog, setSettings, useSettings } from '../lib/store'
import * as T from '../lib/timer'
import { toast } from '../lib/toast'
import { runToLog } from '../lib/training'
import { cx } from '../lib/util'

type WakeLock = { release: () => Promise<void> }

function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    let lock: WakeLock | null = null
    const nav = navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<WakeLock> } }
    nav.wakeLock
      ?.request('screen')
      .then((l) => (lock = l))
      .catch(() => {})
    return () => {
      lock?.release().catch(() => {})
    }
  }, [active])
}

export default function Runner() {
  const nav = useNavigate()
  const settings = useSettings()
  // Coming back to this screen always resumes in a paused state at the last known moment.
  const [run, setRunState] = useState<T.RunState | null>(() => {
    const r = T.loadRun()
    return r ? T.recover(r) : null
  })
  const [now, setNow] = useState(() => Date.now())
  const [endSheet, setEndSheet] = useState(false)
  const [howTo, setHowTo] = useState(false)
  const [notes, setNotes] = useState('')
  const lastSecond = useRef<number | null>(null)
  const runRef = useRef(run)
  runRef.current = run

  const setRun = useCallback((r: T.RunState | null) => {
    setRunState(r)
    T.saveRun(r)
  }, [])

  const running = !!run && T.isRunning(run)
  useWakeLock(running)

  // Pause when leaving the screen or when the app goes to the background.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden' && runRef.current && T.isRunning(runRef.current)) T.saveRun({ ...runRef.current, lastTick: Date.now() })
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      const r = runRef.current
      if (r && !r.done) T.saveRun(T.pause(r))
    }
  }, [])

  // Clock loop.
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      const r = runRef.current
      if (!r) return
      const n = Date.now()
      const res = T.tick(r, n)
      if (res.crossed > 0) {
        const st = T.current(res.state)
        alert(res.finished ? 'finish' : st?.type === 'rest' ? 'rest' : 'work')
        lastSecond.current = null
      } else {
        const st = T.current(r)
        if (st?.mode === 'time') {
          const sec = Math.ceil(T.remaining(r, n) / 1000)
          if (sec <= 3 && sec >= 1 && lastSecond.current !== sec) alert('tick')
          lastSecond.current = sec
        }
      }
      setRun(res.state)
      setNow(n)
    }, 250)
    return () => clearInterval(t)
  }, [running, setRun])

  useBackHandler(!!run && !run.done && !endSheet, () => setEndSheet(true))

  if (!run)
    return (
      <Page title="Training" back="/training">
        <Empty title="No active session" text="Start a session or the simple timer from the Training page." action={<Button variant="primary" onClick={() => nav('/training', { replace: true })}>Go to Training</Button>} />
      </Page>
    )

  const step = T.current(run)!
  const works = run.steps.filter((s) => s.type === 'work').length
  const nextStep = run.steps[run.index + 1]
  const ex = step.exerciseId ? articleById.get(step.exerciseId) : undefined
  const remainingMs = T.remaining(run, now)
  const pct = Math.round((run.index / run.steps.length) * 100)
  const activeSec = T.activeMs(run, now) / 1000

  const toggle = () => {
    unlockAudio()
    const n = Date.now()
    setNow(n)
    setRun(T.isRunning(run) ? T.pause(run, n) : T.start(run, n))
  }
  const advance = () => {
    unlockAudio()
    const n = Date.now()
    const r = T.next(run, n)
    if (r.done) alert('finish')
    setNow(n)
    setRun(r)
  }

  const finishSave = async (completed: boolean) => {
    const r = T.pause(run)
    await saveLog(runToLog(r, T.activeMs(r) / 1000, completed, notes))
    T.saveRun(null)
    runRef.current = null
    setRunState(null)
    toast(completed ? 'Session saved to your history' : 'Saved as a partial session')
    nav('/training/history', { replace: true })
  }
  const discard = () => {
    T.saveRun(null)
    runRef.current = null
    setRunState(null)
    nav('/training', { replace: true })
  }

  // ---------- finished ----------
  if (run.done)
    return (
      <Page title="Session complete" subtitle={run.name}>
        <div className="mb-5 rounded-3xl bg-accent-soft p-6 text-center">
          <div className="text-sm text-muted">Active training time</div>
          <div className="text-4xl font-bold tracking-tight">{T.fmtDuration(activeSec)}</div>
          <div className="mt-1 text-sm text-muted">
            {run.completedExercises.length} exercise{run.completedExercises.length === 1 ? '' : 's'} · {works} rounds
          </div>
        </div>
        <Label label="How did it go? (optional)" hint="Saved with this entry in your training history.">
          <TextArea value={notes} maxLength={2000} onChange={(e) => setNotes(e.target.value)} placeholder="Observations, what felt good, what to ask your teacher…" />
        </Label>
        <Button variant="primary" size="lg" className="mb-2 w-full" onClick={() => finishSave(true)}>
          Save to history
        </Button>
        <Button variant="ghost" className="w-full" onClick={discard}>
          Discard
        </Button>
        <p className="mt-4 text-center text-xs text-muted">Cool down and drink some water.</p>
      </Page>
    )

  // ---------- running ----------
  const isRest = step.type === 'rest'
  return (
    <div className={cx('pt-safe pb-safe flex min-h-full flex-col', isRest ? 'bg-gold-soft/50' : 'bg-bg')}>
      <header className="mx-auto flex h-14 w-full max-w-xl items-center gap-1 px-2">
        <IconButton label="End session" onClick={() => setEndSheet(true)}>
          <X size={22} />
        </IconButton>
        <div className="min-w-0 flex-1 text-center">
          <div className="truncate text-sm font-semibold">{run.name}</div>
          <div className="text-xs text-muted">
            Step {run.index + 1} of {run.steps.length}
          </div>
        </div>
        <IconButton label={settings.sound ? 'Mute sound' : 'Turn sound on'} onClick={() => setSettings({ sound: !settings.sound })}>
          {settings.sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </IconButton>
      </header>
      <div className="mx-auto w-full max-w-xl px-4">
        <ProgressBar pct={pct} tone={isRest ? 'warn' : 'accent'} />
      </div>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-6 py-6 text-center">
        <div className={cx('mb-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest', isRest ? 'bg-gold text-white' : 'bg-accent text-accent-ink')}>{isRest ? 'Rest' : 'Work'}</div>
        <h1 className="text-2xl font-bold leading-tight">{isRest ? 'Rest and breathe' : step.label}</h1>
        {!isRest && (
          <p className="mt-1 text-sm text-muted">
            Round {step.round} of {works}
            {step.sets > 1 ? ` · set ${step.set} of ${step.sets}` : ''}
          </p>
        )}
        <div className="my-6 font-mono text-7xl font-bold tabular-nums tracking-tight sm:text-8xl" aria-live="off" role="timer">
          {step.mode === 'time' ? T.fmtClock(remainingMs) : `${step.reps}×`}
        </div>
        {step.mode === 'reps' && <p className="-mt-4 mb-4 text-sm text-muted">Do {step.reps} repetitions at your own pace, then tap Done. ({T.fmtClock(T.stepElapsed(run, now))} so far)</p>}
        {ex && (
          <button type="button" onClick={() => setHowTo(true)} className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-accent-strong dark:text-accent">
            <BookOpen size={16} /> How to do it
          </button>
        )}
        {nextStep && (
          <p className="text-sm text-muted">
            Next: {nextStep.type === 'rest' ? `Rest ${nextStep.seconds} s` : nextStep.label}
          </p>
        )}
        {!running && run.index === 0 && T.stepElapsed(run, now) === 0 && <p className="mt-3 text-sm text-muted">Warm up first. Tap Start when you are ready.</p>}
        {!running && (run.index > 0 || T.stepElapsed(run, now) > 0) && <p className="mt-3 text-sm font-medium text-warn">Paused</p>}
      </main>

      <footer className="mx-auto w-full max-w-xl px-6 pb-8">
        <div className="flex items-center justify-center gap-4">
          <IconButton label="Previous step" disabled={run.index === 0} onClick={() => setRun(T.prev(run))} className="h-14 w-14 rounded-full border border-line bg-surface">
            <ChevronLeft size={26} />
          </IconButton>
          {step.mode === 'reps' && !isRest ? (
            <button type="button" onClick={advance} className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-ink shadow-lg active:scale-95">
              Done
            </button>
          ) : (
            <button type="button" onClick={toggle} aria-label={running ? 'Pause' : 'Start'} className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lg active:scale-95">
              {running ? <Pause size={34} /> : <Play size={34} className="ml-1" />}
            </button>
          )}
          <IconButton label={step.mode === 'reps' && !isRest ? (running ? 'Pause' : 'Start') : 'Skip to next step'} onClick={step.mode === 'reps' && !isRest ? toggle : advance} className="h-14 w-14 rounded-full border border-line bg-surface">
            {step.mode === 'reps' && !isRest ? running ? <Pause size={24} /> : <Play size={24} /> : <ChevronRight size={26} />}
          </IconButton>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Button size="sm" variant="ghost" icon={<RotateCcw size={16} />} onClick={() => setRun(T.resetStep(run))}>
            Reset step
          </Button>
          <Button size="sm" variant="ghost" icon={<Vibrate size={16} />} onClick={() => setSettings({ vibration: !settings.vibration })} aria-pressed={settings.vibration}>
            Vibration {settings.vibration ? 'on' : 'off'}
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-muted">Active time {T.fmtDuration(activeSec)}</p>
      </footer>

      <Sheet open={endSheet} onClose={() => setEndSheet(false)} title="End this session?">
        <p className="mb-4 text-sm text-muted">You can save what you have done so far, discard it, or keep going.</p>
        <div className="flex flex-col gap-2">
          <Button variant="primary" onClick={() => setEndSheet(false)}>
            Keep going
          </Button>
          <Button onClick={() => finishSave(false)} disabled={T.activeMs(run, now) < 1000}>
            Save as partial session
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setRun(T.pause(run))
              nav('/training')
            }}
          >
            Leave for now (resume later)
          </Button>
          <Button variant="danger" onClick={discard}>
            Discard
          </Button>
        </div>
      </Sheet>
      {ex && (
        <Sheet open={howTo} onClose={() => setHowTo(false)} title={ex.title}>
          <div className="prose-silat text-sm">
            {ex.sections.map((s) => (
              <div key={s.h}>
                <h3 className="!mt-2">{s.h}</h3>
                {s.p?.map((p) => <p key={p}>{p}</p>)}
                {s.l && (
                  <ul>
                    {s.l.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
