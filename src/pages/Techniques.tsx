import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import Diagram from '../components/Diagram'
import { ArticleRow, DIFF_LABEL, List } from '../components/bits'
import { Button, Chip, Empty, Notice, Page, Section, Segmented } from '../components/ui'
import { articlesIn, categoryById } from '../content'
import { completedSet } from '../lib/progress'
import { contentDocs, search } from '../lib/search'
import { useData } from '../lib/store'
import type { Difficulty } from '../lib/types'

type Tab = 'techniques' | 'stances' | 'footwork'
const TECH_CATS = ['defense', 'hand', 'leg', 'sweep', 'forms']
const TAB_CATS: Record<Tab, string[]> = { techniques: TECH_CATS, stances: ['stances'], footwork: ['footwork'] }

export default function Techniques() {
  const data = useData()
  const [params, setParams] = useSearchParams()
  const tab = (['techniques', 'stances', 'footwork'].includes(params.get('tab') ?? '') ? params.get('tab') : 'techniques') as Tab
  const [cat, setCat] = useState<string>('all')
  const [diff, setDiff] = useState<Difficulty | 'all'>('all')
  const [q, setQ] = useState('')
  const done = completedSet(data)

  const matchIds = useMemo(() => {
    if (!q.trim()) return null
    return new Set(search(q, contentDocs(), ['technique', 'stance', 'footwork']).map((r) => r.doc.id))
  }, [q])

  const cats = TAB_CATS[tab].filter((c) => tab !== 'techniques' || cat === 'all' || c === cat)
  const groups = cats.map((c) => ({ c, items: articlesIn(c).filter((a) => (diff === 'all' || a.difficulty === diff) && (!matchIds || matchIds.has(a.id))) }))
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const setTab = (t: Tab) => {
    setCat('all')
    setParams({ tab: t }, { replace: true })
  }

  return (
    <Page title="Techniques" subtitle="Technique, stance and footwork library">
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'techniques', label: 'Techniques' },
          { value: 'stances', label: 'Stances' },
          { value: 'footwork', label: 'Footwork' },
        ]}
        className="mb-3"
      />
      <div className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
        <Search size={18} className="text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${tab}…`} aria-label={`Search ${tab}`} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/70" enterKeyHint="search" />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-muted">
            <X size={18} />
          </button>
        )}
      </div>
      {tab === 'techniques' && (
        <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Technique category">
          <Chip active={cat === 'all'} onClick={() => setCat('all')}>
            All
          </Chip>
          {TECH_CATS.map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
              {categoryById.get(c)!.title.replace(' techniques', '').replace(' & takedown concepts', '')}
            </Chip>
          ))}
        </div>
      )}
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Difficulty">
        {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((d) => (
          <Chip key={d} active={diff === d} onClick={() => setDiff(d)}>
            {d === 'all' ? 'All levels' : DIFF_LABEL[d]}
          </Chip>
        ))}
      </div>

      {tab === 'stances' && !q && diff === 'all' && (
        <div className="mb-4">
          <Diagram id="stance-depan" title="Kuda-kuda depan" />
        </div>
      )}
      {tab === 'footwork' && (
        <Notice tone="info" className="mb-4">
          No single footwork pattern is mandatory for all silat schools. Diagrams show general directions only.
        </Notice>
      )}

      {total === 0 ? (
        <Empty
          icon={<Search size={28} />}
          title="No matches"
          text="Try a different word or clear the filters."
          action={
            <Button
              onClick={() => {
                setQ('')
                setDiff('all')
                setCat('all')
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        groups
          .filter((g) => g.items.length)
          .map((g) => (
            <Section key={g.c} title={categoryById.get(g.c)!.title}>
              <List>
                {g.items.map((a) => (
                  <ArticleRow key={a.id} a={a} done={done.has(a.id)} />
                ))}
              </List>
            </Section>
          ))
      )}
    </Page>
  )
}
