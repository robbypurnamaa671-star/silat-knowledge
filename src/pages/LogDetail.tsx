import { NotebookPen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { List } from '../components/bits'
import { Badge, Button, Empty, Label, Page, Section, Stat, TextArea, confirmDialog } from '../components/ui'
import { articleById } from '../content'
import { deleteLog, putLog, useData } from '../lib/store'
import { fmtDuration } from '../lib/timer'
import { toast } from '../lib/toast'
import { catTitle } from '../lib/training'

const dt = (s: string) => new Date(s).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function LogDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const data = useData()
  const log = data.logs.find((l) => l.id === id)
  const [notes, setNotes] = useState(log?.notes ?? '')
  if (!log)
    return (
      <Page title="Training entry" back>
        <Empty title="This entry no longer exists." />
      </Page>
    )
  const dirty = notes !== log.notes
  const session = data.sessions.find((s) => s.id === log.sessionId)
  return (
    <Page title={log.name} subtitle={dt(log.startedAt)} back>
      <div className="mb-3 flex flex-wrap gap-1.5">
        <Badge tone={log.completed ? 'good' : 'warn'}>{log.completed ? 'Completed' : 'Partial / interrupted'}</Badge>
        <Badge>{catTitle(log.category)}</Badge>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-2">
        <Stat label="Active time" value={fmtDuration(log.activeSec)} />
        <Stat label="Exercises" value={log.exercises.length} />
      </div>
      {log.exercises.length > 0 && (
        <Section title="Exercises practised">
          <List>
            {log.exercises.map((e) => (
              <button key={e} type="button" onClick={() => articleById.has(e) && nav(`/a/${e}`)} className="block w-full px-4 py-3 text-left active:bg-surface-2">
                {articleById.get(e)?.title ?? 'Removed exercise'}
              </button>
            ))}
          </List>
        </Section>
      )}
      <Label label="Notes">
        <TextArea value={notes} maxLength={2000} onChange={(e) => setNotes(e.target.value)} placeholder="How did it go?" rows={4} />
      </Label>
      {dirty && (
        <Button
          variant="primary"
          className="mb-4 w-full"
          onClick={async () => {
            await putLog({ ...log, notes: notes.trim() })
            toast('Notes saved')
          }}
        >
          Save notes
        </Button>
      )}
      <div className="flex flex-col gap-2">
        {session && <Button onClick={() => nav(`/training/s/${session.id}`)}>Open session "{session.name}"</Button>}
        <Button icon={<NotebookPen size={18} />} onClick={() => nav(`/notes/new?type=log&id=${log.id}&kind=observation`)}>
          Add a training observation note
        </Button>
        <Button
          variant="danger"
          icon={<Trash2 size={18} />}
          onClick={async () => {
            if (!(await confirmDialog({ title: 'Delete this entry?', text: 'It will be removed from your history and statistics.', confirm: 'Delete', danger: true }))) return
            const copy = log
            await deleteLog(log.id)
            nav(-1)
            toast('Entry deleted', 'ok', { label: 'Undo', run: () => putLog(copy) })
          }}
        >
          Delete entry
        </Button>
      </div>
    </Page>
  )
}
