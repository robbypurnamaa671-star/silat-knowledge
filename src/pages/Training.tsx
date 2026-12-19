import { AlertTriangle, ChevronRight, Clock, History as HistoryIcon, Library, Play, Plus, Timer } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ICONS, List } from '../components/bits'
import { Button, Card, Empty, Notice, Page, Section, Stat, confirmDialog } from '../components/ui'
import { TRAINING_CATEGORIES } from '../content'
import { activeMs, fmtDuration, loadRun, recover, saveRun } from '../lib/timer'
import { TEMPLATES, catTitle, plannedSec, runToLog, startSessionRun } from '../lib/training'
import { thisWeek, totals } from '../lib/stats'
import { saveLog, saveSession, useData, useSettings } from '../lib/store'
import { toast } from '../lib/toast'
import { uid } from '../lib/util'

export default function Training() {
  const nav = useNavigate()
  const data = useData()
  const settings = useSettings()
  const [run, setRun] = useState(() => loadRun())
  const week = thisWeek(data.logs)
  const all = totals(data.logs)
  const sessions = [...data.sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const start = async (id: string) => {
    const s = data.sessions.find((x) => x.id === id)
    if (!s || !s.exercises.length) return
    if (run && !(await confirmDialog({ title: 'Replace unfinished session?', text: `"${run.name}" is still unfinished. Starting a new session discards it.`, confirm: 'Discard and start', danger: true }))) return
    startSessionRun(s)
    nav('/training/run')
  }

  const savePartial = async () => {
    if (!run) return
    const r = recover(run)
    await saveLog(runToLog(r, activeMs(r) / 1000, false, ''))
    saveRun(null)
    setRun(null)
    toast('Saved to history as a partial session')
  }

  return (
    <Page title="Training" subtitle="Personal training and practice center">
      {run && (
        <Card className="mb-5 border-gold/40 bg-gold-soft/40">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-gold" />
            <div className="min-w-0 flex-1">
              <div className="font-semibold">Unfinished session</div>
              <div className="text-sm text-muted">
                {run.name} · step {run.index + 1} of {run.steps.length} · {fmtDuration(activeMs(recover(run)) / 1000)} active
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="primary" size="sm" icon={<Play size={16} />} onClick={() => nav('/training/run')}>
              Resume
            </Button>
            <Button size="sm" onClick={savePartial}>
              Save as partial
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={async () => {
                if (await confirmDialog({ title: 'Discard this session?', text: 'Nothing will be saved to your history.', confirm: 'Discard', danger: true })) {
                  saveRun(null)
                  setRun(null)
                }
              }}
            >
              Discard
            </Button>
          </div>
        </Card>
      )}

      <div className="mb-5 grid grid-cols-2 gap-2">
        <Button variant="primary" size="lg" icon={<Plus size={20} />} onClick={() => nav('/training/new')}>
          New session
        </Button>
        <Button size="lg" icon={<Timer size={20} />} onClick={() => nav('/training/timer')}>
          Simple timer
        </Button>
      </div>

      <Section title="This week" action={<button type="button" className="text-sm font-medium text-accent-strong dark:text-accent" onClick={() => nav('/training/history')}>History</button>}>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Sessions" value={`${week.sessions}/${settings.weeklyGoal}`} sub="planned" />
          <Stat label="Minutes" value={week.minutes} sub="active time" />
          <Stat label="All time" value={all.sessions} sub={`${all.minutes} min`} />
        </div>
      </Section>

      <Section title="My sessions">
        {sessions.length ? (
          <List>
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center gap-2 pr-2">
                <button type="button" onClick={() => nav(`/training/s/${s.id}`)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {catTitle(s.category)} · {s.exercises.length} exercises · ~{fmtDuration(plannedSec(s))}
                    </span>
                  </span>
                  <ChevronRight size={18} className="text-muted" />
                </button>
                <Button size="sm" variant="primary" aria-label={`Start ${s.name}`} disabled={!s.exercises.length} onClick={() => start(s.id)} icon={<Play size={15} />}>
                  Start
                </Button>
              </div>
            ))}
          </List>
        ) : (
          <Empty icon={<Clock size={28} />} title="No sessions yet" text="Create your own, or start from one of the templates below." action={<Button variant="primary" onClick={() => nav('/training/new')}>Create a session</Button>} />
        )}
      </Section>

      <Section title="Starter templates">
        <List>
          {TEMPLATES.map((t) => (
            <div key={t.name} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{t.name}</div>
                <div className="truncate text-xs text-muted">{t.notes}</div>
              </div>
              <Button
                size="sm"
                onClick={async () => {
                  const id = uid()
                  await saveSession({ ...t, id, exercises: t.exercises.map((e) => ({ ...e, key: uid() })), createdAt: '', updatedAt: '' })
                  toast('Added to My sessions')
                  nav(`/training/s/${id}`)
                }}
              >
                Use
              </Button>
            </div>
          ))}
        </List>
      </Section>

      <Section title="Training categories" action={<button type="button" className="text-sm font-medium text-accent-strong dark:text-accent" onClick={() => nav('/training/exercises')}>All exercises</button>}>
        <div className="grid grid-cols-2 gap-2">
          {TRAINING_CATEGORIES.map((c) => {
            const Icon = ICONS[c.icon] ?? Library
            return (
              <button key={c.id} type="button" onClick={() => nav(`/training/exercises?cat=${c.id}`)} className="card-shadow flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-3 text-left active:scale-[0.98]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-strong dark:text-accent">
                  <Icon size={18} />
                </span>
                <span className="text-sm font-medium leading-tight">{c.title}</span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section>
        <Button className="w-full" icon={<HistoryIcon size={18} />} onClick={() => nav('/training/history')}>
          Training history and activity
        </Button>
      </Section>

      <Notice tone="warn" title="Train sensibly">
        Warm up first, keep most sessions moderate, and plan rest days. Increase time or intensity gradually. Stop if you feel sharp pain or dizziness, and see a health
        professional for persistent pain.
      </Notice>
    </Page>
  )
}
