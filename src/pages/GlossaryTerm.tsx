import { FolderPlus, NotebookPen } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import CollectionSheet from '../components/CollectionSheet'
import { FavButton, KindIcon, List } from '../components/bits'
import { Badge, Button, Empty, IconButton, Notice, Page, Section } from '../components/ui'
import { GLOSSARY_CATS, articleById, termById } from '../content'
import { useData } from '../lib/store'

export default function GlossaryTerm() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const data = useData()
  const [col, setCol] = useState(false)
  const t = termById.get(id)
  if (!t)
    return (
      <Page title="Glossary" back>
        <Empty title="This term is not available." action={<Button onClick={() => nav('/glossary')}>Open glossary</Button>} />
      </Page>
    )
  const notes = data.notes.filter((n) => n.link?.type === 'term' && n.link.id === t.id)
  return (
    <Page
      title={t.term}
      subtitle="Glossary"
      back
      actions={
        <>
          <FavButton id={t.id} title={t.term} />
          <IconButton label="Add to a collection" onClick={() => setCol(true)}>
            <FolderPlus size={20} />
          </IconButton>
        </>
      }
    >
      <h2 className="text-2xl font-bold">{t.term}</h2>
      {t.alt.length > 0 && <p className="text-sm text-muted">Also written: {t.alt.join(', ')}</p>}
      <div className="my-3">
        <Badge tone="aqua">{GLOSSARY_CATS.find((c) => c.id === t.cat)?.title}</Badge>
      </div>
      <p className="mb-3 text-lg font-medium leading-snug">{t.short}</p>
      <p className="mb-4 leading-relaxed">{t.detail}</p>
      <Notice tone="info" className="mb-5">
        Meanings and usage can differ between schools and regions.
      </Notice>
      {t.related.length > 0 && (
        <Section title="Related terms">
          <div className="flex flex-wrap gap-2">
            {t.related.map((r) => {
              const rt = termById.get(r)
              return rt ? (
                <Button key={r} size="sm" onClick={() => nav(`/glossary/${r}`)}>
                  {rt.term}
                </Button>
              ) : null
            })}
          </div>
        </Section>
      )}
      {t.articles.length > 0 && (
        <Section title="Learn more">
          <List>
            {t.articles.map((aid) => {
              const a = articleById.get(aid)
              return a ? (
                <button key={aid} type="button" onClick={() => nav(`/a/${aid}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <KindIcon kind={a.kind} cat={a.cat} size={36} />
                  <span className="min-w-0 flex-1 truncate font-medium">{a.title}</span>
                </button>
              ) : null
            })}
          </List>
        </Section>
      )}
      <Section title="My notes" action={<button type="button" className="text-sm font-medium text-accent-strong dark:text-accent" onClick={() => nav(`/notes/new?type=term&id=${t.id}`)}>Add note</button>}>
        {notes.length ? (
          <List>
            {notes.map((n) => (
              <button key={n.id} type="button" onClick={() => nav(`/notes/${n.id}`)} className="flex w-full gap-3 px-4 py-3 text-left active:bg-surface-2">
                <NotebookPen size={18} className="mt-0.5 text-muted" />
                <span className="min-w-0 flex-1 truncate">{n.title || n.body.slice(0, 60)}</span>
              </button>
            ))}
          </List>
        ) : (
          <p className="text-sm text-muted">No notes on this term yet.</p>
        )}
      </Section>
      <CollectionSheet open={col} onClose={() => setCol(false)} itemId={t.id} title={t.term} />
    </Page>
  )
}
