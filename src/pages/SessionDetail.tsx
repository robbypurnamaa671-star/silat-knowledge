import { Copy, Edit3, NotebookPen, Play, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { DifficultyBadge, List } from '../components/bits'
import { Badge, Button, Empty, IconButton, Page, Section, Stat, confirmDialog } from '../components/ui'
import { articleById } from '../content'
import { fmtDate, toISODate } from '../lib/date'
import { deleteSession, duplicateSession, useData } from '../lib/store'
import { fmtDuration, loadRun } from '../lib/timer'
import { toast } from '../lib/toast'
import { catTitle, plannedSec, startSessionRun } from '../lib/training'

export default function SessionDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const data = useData()
  const s = data.sessions.find((x) => x.id === id)
  if (!s)
    return (
      <Page title="Session" back>
        <Empty title="This session no longer exists." action={<Button onClick={() => nav('/training')}>Back to Training</Button>} />
      </Page>
    )
  const logs = data.logs.filter((l) => l.sessionId === s.id).sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  const notes = data.notes.filter((n) => n.link?.type === 'session' && n.link.id === s.id)

  const start = async () => {
    const run = loadRun()
    if (run && !(await confirmDialog({ title: 'Replace unfinished session?', text: `"${run.name}" is still unfinished. Starting this session discards it.`, confirm: 'Discard and start', danger: true }))) return
    startSessionRun(s)
    nav('/training/run')
  }

  return (
    <Page
      title={s.name}
      subtitle={catTitle(s.category)}
      back
      actions={
        <IconButton label="Edit session" onClick={() => nav(`/training/s/${s.id}/edit`)}>
          <Edit3 size={20} />
        </IconButton>
      }
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        <Badge>{catTitle(s.category)}</Badge>
        <DifficultyBadge d={s.difficulty} />
      </div>
      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat label="Exercises" value={s.exercises.length} />
        <Stat label="Planned" value={`~${fmtDuration(plannedSec(s))}`} sub="incl. rest" />
        <Stat label="Rest" value={`${s.restSec} s`} />
      </div>
      <Button variant="primary" size="lg" className="mb-5 w-full" icon={<Play size={20} />} disabled={!s.exercises.length} onClick={start}>
        Start session
      </Button>

      <Section title="Exercises">
        <List>
          {s.exercises.map((e, i) => {
            const a = articleById.get(e.exerciseId)
            return (
              <button key={e.key} type="button" onClick={() => a && nav(`/a/${a.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                <span className="w-5 text-sm font-semibold text-muted">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a?.title ?? 'Exercise no longer available'}</span>
                  <span className="text-xs text-muted">
                    {e.mode === 'time' ? `${e.seconds} s` : `${e.reps} reps`} × {e.sets} set{e.sets > 1 ? 's' : ''}
                  </span>
                </span>
              </button>
            )
          })}
        </List>
      </Section>

      {s.notes && (
        <Section title="Session notes">
          <p className="whitespace-pre-wrap rounded-2xl border border-line bg-surface p-4 text-sm">{s.notes}</p>
        </Section>
      )}

      <Section title="Training observations" action={<button type="button" className="text-sm font-medium text-accent-strong dark:text-accent" onClick={() => nav(`/notes/new?type=session&id=${s.id}&kind=observation`)}>Add</button>}>
        {notes.length ? (
          <List>
            {notes.map((n) => (
              <button key={n.id} type="button" onClick={() => nav(`/notes/${n.id}`)} className="flex w-full gap-3 px-4 py-3 text-left active:bg-surface-2">
                <NotebookPen size={18} className="mt-0.5 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{n.title || 'Untitled'}</span>
                  <span className="line-clamp-2 text-xs text-muted">{n.body}</span>
                </span>
              </button>
            ))}
          </List>
        ) : (
          <p className="text-sm text-muted">No observations yet.</p>
        )}
      </Section>

      <Section title={`History (${logs.length})`}>
        {logs.length ? (
          <List>
            {logs.slice(0, 10).map((l) => (
              <button key={l.id} type="button" onClick={() => nav(`/training/log/${l.id}`)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left active:bg-surface-2">
                <span>{fmtDate(toISODate(new Date(l.startedAt)))}</span>
                <span className="text-sm text-muted">
                  {fmtDuration(l.activeSec)} {l.completed ? '' : '· partial'}
                </span>
              </button>
            ))}
          </List>
        ) : (
          <p className="text-sm text-muted">Not trained yet.</p>
        )}
      </Section>

      <div className="flex gap-2">
        <Button
          className="flex-1"
          icon={<Copy size={18} />}
          onClick={async () => {
            const nid = await duplicateSession(s.id)
            if (nid) {
              toast('Session duplicated')
              nav(`/training/s/${nid}`)
            }
          }}
        >
          Duplicate
        </Button>
        <Button
          variant="danger"
          className="flex-1"
          icon={<Trash2 size={18} />}
          onClick={async () => {
            if (await confirmDialog({ title: `Delete "${s.name}"?`, text: 'Your training history for this session is kept.', confirm: 'Delete', danger: true })) {
              await deleteSession(s.id)
              toast('Session deleted')
              nav('/training', { replace: true })
            }
          }}
        >
          Delete
        </Button>
      </div>
    </Page>
  )
}
