import { Link2, NotebookPen, Plus, Search, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { List } from '../components/bits'
import { Button, Chip, Empty, Page } from '../components/ui'
import { linkInfo } from '../lib/notes'
import { norm } from '../lib/search'
import { useData } from '../lib/store'

export default function Notes() {
  const nav = useNavigate()
  const data = useData()
  const [q, setQ] = useState('')
  const [f, setF] = useState<'all' | 'note' | 'observation' | 'linked'>('all')
  const list = [...data.notes]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .filter((n) => f === 'all' || (f === 'linked' ? !!n.link : n.kind === f))
    .filter((n) => !q.trim() || norm(`${n.title} ${n.body} ${linkInfo(n.link, data)?.title ?? ''}`).includes(norm(q)))
  return (
    <Page title="Personal notes" subtitle={`${data.notes.length} notes · stored on this device`} back>
      <Button variant="primary" className="mb-4 w-full" icon={<Plus size={18} />} onClick={() => nav('/notes/new')}>
        New note
      </Button>
      {data.notes.length > 0 && (
        <>
          <div className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
            <Search size={18} className="text-muted" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes" aria-label="Search notes" className="min-w-0 flex-1 bg-transparent outline-none" />
            {q && (
              <button type="button" aria-label="Clear" onClick={() => setQ('')} className="text-muted">
                <X size={18} />
              </button>
            )}
          </div>
          <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
            {(
              [
                ['all', 'All'],
                ['note', 'Notes'],
                ['observation', 'Training observations'],
                ['linked', 'Linked'],
              ] as const
            ).map(([k, l]) => (
              <Chip key={k} active={f === k} onClick={() => setF(k)}>
                {l}
              </Chip>
            ))}
          </div>
        </>
      )}
      {list.length === 0 ? (
        <Empty icon={<NotebookPen size={28} />} title={data.notes.length ? 'No matching notes' : 'No notes yet'} text={data.notes.length ? 'Try another word or filter.' : 'Write down corrections from your teacher, training observations or things to look up. You can link a note to a lesson, term or session.'} />
      ) : (
        <List>
          {list.map((n) => {
            const li = linkInfo(n.link, data)
            return (
              <button key={n.id} type="button" onClick={() => nav(`/notes/${n.id}`)} className="block w-full px-4 py-3 text-left active:bg-surface-2">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">{n.title || 'Untitled note'}</span>
                  <span className="shrink-0 text-xs text-muted">{new Date(n.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </span>
                {n.body && <span className="mt-0.5 line-clamp-2 text-sm text-muted">{n.body}</span>}
                <span className="mt-1 flex flex-wrap gap-2 text-xs text-muted">
                  {n.kind === 'observation' && <span className="rounded bg-gold-soft px-1.5 text-gold">Observation</span>}
                  {li && (
                    <span className="inline-flex items-center gap-1">
                      <Link2 size={12} /> {li.title}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </List>
      )}
    </Page>
  )
}
