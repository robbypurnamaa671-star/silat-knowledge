import { FolderOpen, FolderPlus, Search, Star, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { KindIcon, List } from '../components/bits'
import { Button, Empty, IconButton, Input, Page, Section, Segmented, Sheet } from '../components/ui'
import { resolveItem } from '../content'
import { norm } from '../lib/search'
import { saveCollection, toggleFavorite, useData } from '../lib/store'
import { toast } from '../lib/toast'
import { uid } from '../lib/util'

export default function Favorites() {
  const nav = useNavigate()
  const data = useData()
  const [tab, setTab] = useState<'saved' | 'collections'>('saved')
  const [q, setQ] = useState('')
  const [newCol, setNewCol] = useState(false)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')

  const items = [...data.favorites]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((f) => ({ f, r: resolveItem(f.id) }))
    .filter((x) => x.r && (!q.trim() || norm(`${x.r.title} ${x.r.sub}`).includes(norm(q))))
  const missing = data.favorites.filter((f) => !resolveItem(f.id)).length

  const create = async () => {
    const n = name.trim()
    if (!n) return
    if (data.collections.some((c) => c.name.toLowerCase() === n.toLowerCase())) return toast('A collection with this name already exists', 'error')
    const id = uid()
    await saveCollection({ id, name: n, description: desc.trim().slice(0, 300), items: [], createdAt: '', updatedAt: '' })
    setNewCol(false)
    setName('')
    setDesc('')
    nav(`/collections/${id}`)
  }

  return (
    <Page title="Favorites" back>
      <Segmented
        value={tab}
        onChange={setTab}
        className="mb-4"
        options={[
          { value: 'saved', label: `Saved (${data.favorites.length - missing})` },
          { value: 'collections', label: `Collections (${data.collections.length})` },
        ]}
      />
      {tab === 'saved' ? (
        <>
          {data.favorites.length > 0 && (
            <div className="mb-4 flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
              <Search size={18} className="text-muted" aria-hidden />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search saved content" aria-label="Search saved content" className="min-w-0 flex-1 bg-transparent outline-none" />
              {q && (
                <button type="button" aria-label="Clear" onClick={() => setQ('')} className="text-muted">
                  <X size={18} />
                </button>
              )}
            </div>
          )}
          {items.length === 0 ? (
            <Empty
              icon={<Star size={28} />}
              title={q ? 'Nothing matches' : 'No favorites yet'}
              text={q ? 'Try another word.' : 'Tap the star on any lesson, technique or glossary term to save it here.'}
              action={!q && <Button variant="primary" onClick={() => nav('/techniques')}>Explore techniques</Button>}
            />
          ) : (
            <List>
              {items.map(({ f, r }) => (
                <div key={f.id} className="flex items-center pr-1">
                  <button type="button" onClick={() => nav(r!.to)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                    <KindIcon kind={r!.kind} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{r!.title}</span>
                      <span className="block truncate text-xs text-muted">{r!.sub}</span>
                    </span>
                  </button>
                  <IconButton
                    label={`Remove ${r!.title} from favorites`}
                    onClick={async () => {
                      await toggleFavorite(f.id)
                      toast('Removed from favorites', 'ok', { label: 'Undo', run: () => toggleFavorite(f.id) })
                    }}
                  >
                    <Star size={20} className="fill-gold text-gold" />
                  </IconButton>
                </div>
              ))}
            </List>
          )}
        </>
      ) : (
        <>
          <Button variant="primary" className="mb-4 w-full" icon={<FolderPlus size={18} />} onClick={() => setNewCol(true)}>
            New collection
          </Button>
          {data.collections.length === 0 ? (
            <Empty icon={<FolderOpen size={28} />} title="No collections yet" text="Collections group lessons, techniques and terms your way, for example 'Kicks to review' or 'History reading list'." />
          ) : (
            <Section>
              <List>
                {[...data.collections]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((c) => (
                    <button key={c.id} type="button" onClick={() => nav(`/collections/${c.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold">
                        <FolderOpen size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{c.name}</span>
                        <span className="block truncate text-xs text-muted">{c.description || `${c.items.length} items`}</span>
                      </span>
                      <span className="text-xs text-muted">{c.items.length}</span>
                    </button>
                  ))}
              </List>
            </Section>
          )}
        </>
      )}
      <Sheet
        open={newCol}
        onClose={() => setNewCol(false)}
        title="New collection"
        footer={
          <Button variant="primary" className="flex-1" disabled={!name.trim()} onClick={create}>
            Create
          </Button>
        }
      >
        <label className="mb-3 block">
          <span className="mb-1.5 block text-sm font-medium">Name</span>
          <Input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kicks to review" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Description (optional)</span>
          <Input value={desc} maxLength={300} onChange={(e) => setDesc(e.target.value)} />
        </label>
      </Sheet>
    </Page>
  )
}
