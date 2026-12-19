import { Check, FolderPlus } from 'lucide-react'
import { useState } from 'react'
import { saveCollection, toggleInCollection, useData } from '../lib/store'
import { toast } from '../lib/toast'
import { uid } from '../lib/util'
import { Button, Input, Sheet } from './ui'

/** Add or remove one item from the user's custom learning collections. */
export default function CollectionSheet({ open, onClose, itemId, title }: { open: boolean; onClose: () => void; itemId: string; title: string }) {
  const data = useData()
  const [name, setName] = useState('')
  const create = async () => {
    const n = name.trim()
    if (!n) return
    if (data.collections.some((c) => c.name.toLowerCase() === n.toLowerCase())) {
      toast('A collection with this name already exists', 'error')
      return
    }
    await saveCollection({ id: uid(), name: n.slice(0, 60), description: '', items: [itemId], createdAt: '', updatedAt: '' })
    setName('')
    toast(`Added to "${n}"`)
  }
  return (
    <Sheet open={open} onClose={onClose} title={`Add "${title}" to a collection`}>
      {data.collections.length === 0 && <p className="mb-3 text-sm text-muted">Collections group lessons, techniques and terms your way, for example "Before grading" or "Kicks to review".</p>}
      <div className="mb-4 flex flex-col">
        {data.collections.map((c) => {
          const has = c.items.includes(itemId)
          return (
            <button
              key={c.id}
              type="button"
              role="checkbox"
              aria-checked={has}
              onClick={async () => {
                await toggleInCollection(c.id, itemId)
                toast(has ? `Removed from "${c.name}"` : `Added to "${c.name}"`)
              }}
              className="flex h-12 items-center gap-3 rounded-xl px-2 text-left active:bg-surface-2"
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-md border ${has ? 'border-accent bg-accent text-accent-ink' : 'border-line'}`}>{has && <Check size={15} strokeWidth={3} />}</span>
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <span className="text-xs text-muted">{c.items.length}</span>
            </button>
          )
        })}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          create()
        }}
      >
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="New collection name" aria-label="New collection name" />
        <Button type="submit" variant="primary" disabled={!name.trim()} icon={<FolderPlus size={18} />}>
          Create
        </Button>
      </form>
    </Sheet>
  )
}
