import { Edit3, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { KindIcon, List } from '../components/bits'
import { Button, Empty, IconButton, Input, Page, Sheet, confirmDialog } from '../components/ui'
import { resolveItem } from '../content'
import { deleteCollection, saveCollection, toggleInCollection, useData } from '../lib/store'
import { toast } from '../lib/toast'

export default function CollectionPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const data = useData()
  const c = data.collections.find((x) => x.id === id)
  const [edit, setEdit] = useState(false)
  const [name, setName] = useState(c?.name ?? '')
  const [desc, setDesc] = useState(c?.description ?? '')
  if (!c)
    return (
      <Page title="Collection" back>
        <Empty title="This collection no longer exists." />
      </Page>
    )
  const items = c.items.map((i) => ({ i, r: resolveItem(i) })).filter((x) => x.r)
  return (
    <Page
      title={c.name}
      subtitle={`${items.length} items`}
      back
      actions={
        <IconButton label="Rename collection" onClick={() => setEdit(true)}>
          <Edit3 size={20} />
        </IconButton>
      }
    >
      {c.description && <p className="mb-4 text-sm text-muted">{c.description}</p>}
      {items.length === 0 ? (
        <Empty title="This collection is empty" text="Open any lesson, technique or glossary term and choose 'Add to a collection'." action={<Button onClick={() => nav('/techniques')}>Browse techniques</Button>} />
      ) : (
        <List className="mb-6">
          {items.map(({ i, r }) => (
            <div key={i} className="flex items-center pr-1">
              <button type="button" onClick={() => nav(r!.to)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                <KindIcon kind={r!.kind} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{r!.title}</span>
                  <span className="block truncate text-xs text-muted">{r!.sub}</span>
                </span>
              </button>
              <IconButton label={`Remove ${r!.title} from this collection`} onClick={() => toggleInCollection(c.id, i)}>
                <X size={18} />
              </IconButton>
            </div>
          ))}
        </List>
      )}
      <Button
        variant="danger"
        className="mt-4 w-full"
        icon={<Trash2 size={18} />}
        onClick={async () => {
          if (await confirmDialog({ title: `Delete "${c.name}"?`, text: 'The lessons and terms themselves are not affected.', confirm: 'Delete', danger: true })) {
            await deleteCollection(c.id)
            toast('Collection deleted')
            nav(-1)
          }
        }}
      >
        Delete collection
      </Button>
      <Sheet
        open={edit}
        onClose={() => setEdit(false)}
        title="Edit collection"
        footer={
          <Button
            variant="primary"
            className="flex-1"
            disabled={!name.trim()}
            onClick={async () => {
              if (data.collections.some((x) => x.id !== c.id && x.name.toLowerCase() === name.trim().toLowerCase())) return toast('A collection with this name already exists', 'error')
              await saveCollection({ ...c, name: name.trim(), description: desc.trim() })
              setEdit(false)
              toast('Saved')
            }}
          >
            Save
          </Button>
        }
      >
        <label className="mb-3 block">
          <span className="mb-1.5 block text-sm font-medium">Name</span>
          <Input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Description</span>
          <Input value={desc} maxLength={300} onChange={(e) => setDesc(e.target.value)} />
        </label>
      </Sheet>
    </Page>
  )
}
