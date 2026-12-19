import { useSearchParams } from 'react-router'
import { ArticleRow, List } from '../components/bits'
import { Chip, Notice, Page, Section } from '../components/ui'
import { ARTICLES, TRAINING_CATEGORIES } from '../content'

const EX = ARTICLES.filter((a) => a.kind === 'exercise')

export default function Exercises() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') ?? 'all'
  const cats = TRAINING_CATEGORIES.filter((c) => cat === 'all' || c.id === cat)
  return (
    <Page title="Exercise library" subtitle={`${EX.length} solo exercises`} back>
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Training category">
        <Chip active={cat === 'all'} onClick={() => setParams({}, { replace: true })}>
          All
        </Chip>
        {TRAINING_CATEGORIES.map((c) => (
          <Chip key={c.id} active={cat === c.id} onClick={() => setParams({ cat: c.id }, { replace: true })}>
            {c.title}
          </Chip>
        ))}
      </div>
      <Notice tone="info" className="mb-4">
        All exercises here are for solo practice at a moderate pace. Start with the suggested amounts and progress gradually.
      </Notice>
      {cats.map((c) => (
        <Section key={c.id} title={c.title}>
          <List>
            {EX.filter((e) => e.cat === c.id).map((e) => (
              <ArticleRow key={e.id} a={e} />
            ))}
          </List>
        </Section>
      ))}
    </Page>
  )
}
