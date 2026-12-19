import { Search, Star, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { List } from '../components/bits'
import { Chip, Empty, Page, Section, Segmented } from '../components/ui'
import { GLOSSARY, GLOSSARY_CATS } from '../content'
import { contentDocs, search } from '../lib/search'
import { useData } from '../lib/store'
import type { GlossaryTerm } from '../lib/types'

export default function Glossary() {
  const nav = useNavigate()
  const data = useData()
  const [q, setQ] = useState('')
  const [view, setView] = useState<'az' | 'cat'>('az')
  const [cat, setCat] = useState('all')
  const [saved, setSaved] = useState(false)
  const favs = new Set(data.favorites.map((f) => f.id))

  const terms = useMemo(() => {
    let list = GLOSSARY
    if (q.trim()) {
      const order = search(q, contentDocs(), ['term']).map((r) => r.doc.id)
      list = order.map((id) => GLOSSARY.find((g) => g.id === id)!).filter(Boolean)
    } else list = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term))
    if (cat !== 'all') list = list.filter((t) => t.cat === cat)
    if (saved) list = list.filter((t) => favs.has(t.id))
    return list
    // favs derives from data
  }, [q, cat, saved, data.favorites]) // eslint-disable-line react-hooks/exhaustive-deps

  const groups: [string, GlossaryTerm[]][] = q.trim()
    ? [['Results', terms]]
    : view === 'az'
      ? [...terms.reduce((m, t) => m.set(t.term[0].toUpperCase(), [...(m.get(t.term[0].toUpperCase()) ?? []), t]), new Map<string, GlossaryTerm[]>())]
      : GLOSSARY_CATS.map((c) => [c.title, terms.filter((t) => t.cat === c.id)] as [string, GlossaryTerm[]]).filter(([, l]) => l.length)

  return (
    <Page title="Glossary" subtitle={`${GLOSSARY.length} Pencak Silat terms`} back>
      <div className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
        <Search size={18} className="text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms, spellings, meanings" aria-label="Search glossary" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/70" enterKeyHint="search" />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-muted">
            <X size={18} />
          </button>
        )}
      </div>
      {!q.trim() && (
        <Segmented
          value={view}
          onChange={setView}
          className="mb-3"
          options={[
            { value: 'az', label: 'A–Z' },
            { value: 'cat', label: 'By category' },
          ]}
        />
      )}
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
        <Chip active={saved} onClick={() => setSaved(!saved)}>
          <Star size={14} /> Saved
        </Chip>
        <Chip active={cat === 'all'} onClick={() => setCat('all')}>
          All
        </Chip>
        {GLOSSARY_CATS.map((c) => (
          <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
            {c.title}
          </Chip>
        ))}
      </div>
      {terms.length === 0 ? (
        <Empty title={saved ? 'No saved terms here' : 'No matching terms'} text={saved ? 'Tap the star on a term to save it.' : 'Try another spelling or remove filters.'} />
      ) : (
        groups.map(([title, list]) => (
          <Section key={title} title={title}>
            <List>
              {list.map((t) => (
                <button key={t.id} type="button" onClick={() => nav(`/glossary/${t.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {t.term}
                      {t.alt.length > 0 && <span className="font-normal text-muted"> · {t.alt.join(', ')}</span>}
                    </span>
                    <span className="block truncate text-sm text-muted">{t.short}</span>
                  </span>
                  {favs.has(t.id) && <Star size={15} className="shrink-0 fill-gold text-gold" aria-label="Saved" />}
                </button>
              ))}
            </List>
          </Section>
        ))
      )}
    </Page>
  )
}
