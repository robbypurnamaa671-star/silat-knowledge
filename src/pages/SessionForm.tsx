import { ArrowDown, ArrowUp, Check, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { DIFF_LABEL } from '../components/bits'
import { Button, Chip, Empty, FieldError, IconButton, Input, Label, NumberInput, Page, Section, Segmented, Select, Sheet, TextArea } from '../components/ui'
import { ARTICLES, TRAINING_CATEGORIES, articleById } from '../content'
import { contentDocs, search } from '../lib/search'
import { saveSession, useData } from '../lib/store'
import { toast } from '../lib/toast'
import { catTitle, exerciseDefaults } from '../lib/training'
import type { Difficulty, SessionExercise } from '../lib/types'
import { LIMITS } from '../lib/validate'
import { uid } from '../lib/util'

const EXERCISES = ARTICLES.filter((a) => a.kind === 'exercise')

interface Row extends Omit<SessionExercise, 'seconds' | 'reps' | 'sets'> {
  seconds: string
  reps: string
  sets: string
}
const toRow = (e: SessionExercise): Row => ({ ...e, seconds: String(e.seconds), reps: String(e.reps), sets: String(e.sets) })
const int = (s: string) => (/^\d+$/.test(s.trim()) ? parseInt(s, 10) : NaN)

function ExercisePicker({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (ids: string[]) => void }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [picked, setPicked] = useState<string[]>([])
  const list = useMemo(() => {
    const ids = q.trim() ? new Set(search(q, contentDocs(), ['exercise']).map((r) => r.doc.id)) : null
    return EXERCISES.filter((e) => (cat === 'all' || e.cat === cat) && (!ids || ids.has(e.id)))
  }, [q, cat])
  const close = () => {
    setPicked([])
    setQ('')
    onClose()
  }
  return (
    <Sheet
      open={open}
      onClose={close}
      title="Add exercises"
      footer={
        <Button
          variant="primary"
          className="flex-1"
          disabled={!picked.length}
          onClick={() => {
            onAdd(picked)
            close()
          }}
        >
          Add {picked.length || ''} exercise{picked.length === 1 ? '' : 's'}
        </Button>
      }
    >
      <div className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3">
        <Search size={18} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises" aria-label="Search exercises" className="min-w-0 flex-1 bg-transparent outline-none" />
      </div>
      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
        <Chip active={cat === 'all'} onClick={() => setCat('all')}>
          All
        </Chip>
        {TRAINING_CATEGORIES.map((c) => (
          <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
            {c.title}
          </Chip>
        ))}
      </div>
      {list.length === 0 && <p className="py-6 text-center text-sm text-muted">No exercises match.</p>}
      <div className="flex flex-col">
        {list.map((e) => {
          const on = picked.includes(e.id)
          return (
            <button key={e.id} type="button" role="checkbox" aria-checked={on} onClick={() => setPicked(on ? picked.filter((x) => x !== e.id) : [...picked, e.id])} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-left active:bg-surface-2">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${on ? 'border-accent bg-accent text-accent-ink' : 'border-line'}`}>{on && <Check size={15} strokeWidth={3} />}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px]">{e.title}</span>
                <span className="block truncate text-xs text-muted">
                  {catTitle(e.cat)} · {e.summary}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}

export default function SessionForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const data = useData()
  const existing = id ? data.sessions.find((s) => s.id === id) : undefined
  const preEx = params.get('ex')
  const [name, setName] = useState(existing?.name ?? '')
  const [category, setCategory] = useState(existing?.category ?? (preEx ? (articleById.get(preEx)?.cat ?? 'fundamentals') : 'fundamentals'))
  const [difficulty, setDifficulty] = useState<Difficulty>(existing?.difficulty ?? 'beginner')
  const [rest, setRest] = useState(String(existing?.restSec ?? 30))
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [rows, setRows] = useState<Row[]>(() => (existing ? existing.exercises.map(toRow) : preEx && articleById.get(preEx)?.kind === 'exercise' ? [toRow(exerciseDefaults(preEx))] : []))
  const [picker, setPicker] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (id && !existing)
    return (
      <Page title="Session" back>
        <Empty title="This session no longer exists." />
      </Page>
    )

  const upd = (key: string, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)))
  const move = (i: number, d: number) =>
    setRows((r) => {
      const n = [...r]
      const j = i + d
      if (j < 0 || j >= n.length) return r
      ;[n[i], n[j]] = [n[j], n[i]]
      return n
    })

  const save = async () => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Give the session a name.'
    if (name.trim().length > LIMITS.sessionName) e.name = `Use at most ${LIMITS.sessionName} characters.`
    if (data.sessions.some((s) => s.id !== id && s.name.trim().toLowerCase() === name.trim().toLowerCase())) e.name = 'You already have a session with this name.'
    const r = int(rest)
    if (!(r >= LIMITS.rest[0] && r <= LIMITS.rest[1])) e.rest = `Rest must be a whole number from ${LIMITS.rest[0]} to ${LIMITS.rest[1]} seconds.`
    if (!rows.length) e.exercises = 'Add at least one exercise.'
    if (rows.length > LIMITS.maxExercises) e.exercises = `Use at most ${LIMITS.maxExercises} exercises.`
    const exercises: SessionExercise[] = []
    for (const row of rows) {
      const sec = int(row.seconds)
      const reps = int(row.reps)
      const sets = int(row.sets)
      if (row.mode === 'time' && !(sec >= LIMITS.seconds[0] && sec <= LIMITS.seconds[1])) e[row.key] = `Duration must be ${LIMITS.seconds[0]}–${LIMITS.seconds[1]} seconds.`
      else if (row.mode === 'reps' && !(reps >= LIMITS.reps[0] && reps <= LIMITS.reps[1])) e[row.key] = `Repetitions must be ${LIMITS.reps[0]}–${LIMITS.reps[1]}.`
      else if (!(sets >= LIMITS.sets[0] && sets <= LIMITS.sets[1])) e[row.key] = `Sets must be ${LIMITS.sets[0]}–${LIMITS.sets[1]}.`
      exercises.push({ key: row.key, exerciseId: row.exerciseId, mode: row.mode, seconds: sec || 30, reps: reps || 10, sets: sets || 1 })
    }
    setErrors(e)
    if (Object.keys(e).length) {
      toast('Please fix the highlighted fields', 'error')
      return
    }
    const sid = existing?.id ?? uid()
    await saveSession({ id: sid, name: name.trim(), category, difficulty, restSec: r, notes: notes.trim(), exercises, createdAt: existing?.createdAt ?? '', updatedAt: '' })
    toast(existing ? 'Session updated' : 'Session created')
    nav(`/training/s/${sid}`, { replace: true })
  }

  return (
    <Page title={existing ? 'Edit session' : 'New session'} back>
      <Label label="Session name">
        <Input value={name} maxLength={LIMITS.sessionName} onChange={(e) => setName(e.target.value)} placeholder="e.g. Morning stances" aria-invalid={!!errors.name} />
        <FieldError msg={errors.name} />
      </Label>
      <Label label="Training category">
        <Select value={category} onChange={setCategory} options={TRAINING_CATEGORIES.map((c) => ({ value: c.id, label: c.title }))} />
      </Label>
      <Label label="Difficulty" group>
        <Segmented value={difficulty} onChange={setDifficulty} options={(['beginner', 'intermediate', 'advanced'] as Difficulty[]).map((d) => ({ value: d, label: DIFF_LABEL[d] }))} />
      </Label>
      <Label label="Rest between exercises and sets" hint="0 to skip rest. Rest helps you keep good form.">
        <NumberInput value={rest} onChange={setRest} unit="seconds" decimal={false} invalid={!!errors.rest} ariaLabel="Rest seconds" />
        <FieldError msg={errors.rest} />
      </Label>

      <Section title={`Exercises (${rows.length})`} action={<Button size="sm" icon={<Plus size={16} />} onClick={() => setPicker(true)}>Add</Button>}>
        <FieldError msg={errors.exercises} />
        {rows.length === 0 ? (
          <Empty title="No exercises yet" text="Add exercises from the library. Warm up first and finish with a cool-down." action={<Button variant="primary" onClick={() => setPicker(true)}>Add exercises</Button>} />
        ) : (
          <ol className="space-y-2">
            {rows.map((row, i) => {
              const a = articleById.get(row.exerciseId)
              return (
                <li key={row.key} className="rounded-2xl border border-line bg-surface p-3">
                  <div className="flex items-center gap-1">
                    <span className="w-6 text-sm font-semibold text-muted">{i + 1}.</span>
                    <span className="min-w-0 flex-1 truncate font-medium">{a?.title ?? 'Unknown exercise'}</span>
                    <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                      <ArrowUp size={18} />
                    </IconButton>
                    <IconButton label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>
                      <ArrowDown size={18} />
                    </IconButton>
                    <IconButton label={`Remove ${a?.title ?? 'exercise'}`} onClick={() => setRows((r) => r.filter((x) => x.key !== row.key))}>
                      <Trash2 size={18} className="text-danger" />
                    </IconButton>
                  </div>
                  <div className="mt-2 grid grid-cols-[1fr_1fr_0.8fr] gap-2">
                    <Segmented
                      value={row.mode}
                      onChange={(m) => upd(row.key, { mode: m })}
                      options={[
                        { value: 'time', label: 'Time' },
                        { value: 'reps', label: 'Reps' },
                      ]}
                    />
                    {row.mode === 'time' ? (
                      <NumberInput value={row.seconds} onChange={(v) => upd(row.key, { seconds: v })} unit="sec" decimal={false} ariaLabel={`${a?.title} duration in seconds`} invalid={!!errors[row.key]} />
                    ) : (
                      <NumberInput value={row.reps} onChange={(v) => upd(row.key, { reps: v })} unit="reps" decimal={false} ariaLabel={`${a?.title} repetitions`} invalid={!!errors[row.key]} />
                    )}
                    <NumberInput value={row.sets} onChange={(v) => upd(row.key, { sets: v })} unit="sets" decimal={false} ariaLabel={`${a?.title} sets`} invalid={!!errors[row.key]} />
                  </div>
                  <FieldError msg={errors[row.key]} />
                </li>
              )
            })}
          </ol>
        )}
      </Section>

      <Label label="Personal notes (optional)">
        <TextArea value={notes} maxLength={LIMITS.sessionNotes} onChange={(e) => setNotes(e.target.value)} placeholder="Goals, reminders, what to focus on…" />
      </Label>

      <div className="mt-2 flex gap-2">
        <Button className="flex-1" onClick={() => nav(-1)}>
          Cancel
        </Button>
        <Button variant="primary" className="flex-1" onClick={save}>
          {existing ? 'Save changes' : 'Create session'}
        </Button>
      </div>
      <ExercisePicker open={picker} onClose={() => setPicker(false)} onAdd={(ids) => setRows((r) => [...r, ...ids.map((x) => toRow(exerciseDefaults(x)))])} />
    </Page>
  )
}
