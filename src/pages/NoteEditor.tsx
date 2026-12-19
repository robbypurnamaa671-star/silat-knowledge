import { Link2, Search, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Button, Empty, FieldError, IconButton, Input, Label, Page, Segmented, Sheet, TextArea, confirmDialog } from '../components/ui'
import { useBackHandler } from '../lib/back'
import { linkInfo } from '../lib/notes'
import { contentDocs, norm, search } from '../lib/search'
import { deleteNote, putNote, saveNote, useData } from '../lib/store'
import { toast } from '../lib/toast'
import type { Note, NoteLink } from '../lib/types'
import { LIMITS } from '../lib/validate'
import { uid } from '../lib/util'

function LinkPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (l: NoteLink) => void }) {
  const data = useData()
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const content = q.trim() ? search(q, contentDocs(), null, 20).map((r) => ({ id: r.doc.id, title: r.doc.title, sub: r.doc.sub, type: (r.doc.type === 'term' ? 'term' : 'article') as NoteLink['type'] })) : []
    const sessions = data.sessions.filter((s) => !q.trim() || norm(s.name).includes(norm(q))).map((s) => ({ id: s.id, title: s.name, sub: 'Training session', type: 'session' as const }))
    return [...sessions.slice(0, q.trim() ? 5 : 10), ...content]
  }, [q, data.sessions])
  return (
    <Sheet open={open} onClose={onClose} title="Link to…">
      <div className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3">
        <Search size={18} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lessons, techniques, terms, sessions" aria-label="Search items to link" className="min-w-0 flex-1 bg-transparent outline-none" />
      </div>
      {results.length === 0 && <p className="py-4 text-center text-sm text-muted">{q ? 'Nothing found.' : 'Type to search, or pick a training session.'}</p>}
      <div className="flex flex-col">
        {results.map((r) => (
          <button
            key={`${r.type}:${r.id}`}
            type="button"
            onClick={() => {
              onPick({ type: r.type, id: r.id })
              onClose()
            }}
            className="rounded-xl px-2 py-2.5 text-left active:bg-surface-2"
          >
            <span className="block truncate">{r.title}</span>
            <span className="block truncate text-xs text-muted">{r.sub}</span>
          </button>
        ))}
      </div>
    </Sheet>
  )
}

export default function NoteEditor() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const data = useData()
  const existing = id ? data.notes.find((n) => n.id === id) : undefined
  const initLink: NoteLink | null = existing ? existing.link : params.get('type') && params.get('id') ? { type: params.get('type') as NoteLink['type'], id: params.get('id')! } : null
  const [title, setTitle] = useState(existing?.title ?? '')
  const [body, setBody] = useState(existing?.body ?? '')
  const [kind, setKind] = useState<Note['kind']>(existing?.kind ?? (params.get('kind') === 'observation' ? 'observation' : 'note'))
  const [link, setLink] = useState<NoteLink | null>(initLink)
  const [picker, setPicker] = useState(false)
  const [err, setErr] = useState('')
  const dirty = existing ? title !== existing.title || body !== existing.body || kind !== existing.kind || JSON.stringify(link) !== JSON.stringify(existing.link) : !!(title.trim() || body.trim())

  const leave = async () => {
    if (dirty && !(await confirmDialog({ title: 'Discard changes?', text: 'Your changes to this note have not been saved.', confirm: 'Discard', danger: true }))) return
    nav(-1)
  }
  useBackHandler(dirty, leave)

  if (id && !existing)
    return (
      <Page title="Note" back>
        <Empty title="This note no longer exists." action={<Button onClick={() => nav('/notes')}>All notes</Button>} />
      </Page>
    )

  const li = linkInfo(link, data)
  const save = async () => {
    if (!title.trim() && !body.trim()) return setErr('Write a title or some text first.')
    const nid = existing?.id ?? uid()
    await saveNote({ id: nid, title: title.trim(), body: body.trim(), kind, link, createdAt: existing?.createdAt ?? '', updatedAt: '' })
    toast(existing ? 'Note saved' : 'Note created')
    nav(-1)
  }

  return (
    <Page
      title={existing ? 'Edit note' : 'New note'}
      back={false}
      actions={
        <>
          <Button variant="ghost" size="sm" onClick={leave}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={save}>
            Save
          </Button>
        </>
      }
    >
      <Label label="Type" group>
        <Segmented
          value={kind}
          onChange={setKind}
          options={[
            { value: 'note', label: 'Learning note' },
            { value: 'observation', label: 'Training observation' },
          ]}
        />
      </Label>
      <Label label="Title">
        <Input value={title} maxLength={LIMITS.noteTitle} onChange={(e) => (setTitle(e.target.value), setErr(''))} placeholder="e.g. Correction from guru" />
      </Label>
      <Label label="Note" hint={`${body.length}/${LIMITS.noteBody}`}>
        <TextArea value={body} rows={8} maxLength={LIMITS.noteBody} onChange={(e) => (setBody(e.target.value), setErr(''))} placeholder="What did you learn, notice or want to remember?" />
        <FieldError msg={err} />
      </Label>
      <div className="mb-6">
        <span className="mb-1.5 block text-sm font-medium">Linked to</span>
        {link ? (
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
            <Link2 size={16} className="text-muted" />
            {li ? (
              <button type="button" className="min-w-0 flex-1 truncate text-left text-accent-strong dark:text-accent" onClick={() => nav(li.to)}>
                {li.title}
              </button>
            ) : (
              <span className="min-w-0 flex-1 truncate text-muted">Linked item no longer exists</span>
            )}
            <IconButton label="Remove link" onClick={() => setLink(null)}>
              <X size={18} />
            </IconButton>
          </div>
        ) : (
          <Button className="w-full" icon={<Link2 size={18} />} onClick={() => setPicker(true)}>
            Link to a lesson, technique, term or session
          </Button>
        )}
      </div>
      {existing && (
        <Button
          variant="danger"
          className="w-full"
          icon={<Trash2 size={18} />}
          onClick={async () => {
            if (!(await confirmDialog({ title: 'Delete this note?', confirm: 'Delete', danger: true }))) return
            const copy = existing
            await deleteNote(existing.id)
            nav(-1)
            toast('Note deleted', 'ok', { label: 'Undo', run: () => putNote(copy) })
          }}
        >
          Delete note
        </Button>
      )}
      {existing && <p className="mt-4 text-center text-xs text-muted">Created {new Date(existing.createdAt).toLocaleString('en-GB')} · Updated {new Date(existing.updatedAt).toLocaleString('en-GB')}</p>}
      <LinkPicker open={picker} onClose={() => setPicker(false)} onPick={setLink} />
    </Page>
  )
}
