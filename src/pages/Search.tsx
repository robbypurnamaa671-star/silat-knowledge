import { ArrowUpLeft, Clock, Search as SearchIcon, TrendingUp, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ArticleRow, KindIcon, List } from '../components/bits'
import { Chip, Empty, IconButton, Section } from '../components/ui'
import { FILTERS, POPULAR, addRecentSearch, clearRecentSearches, contentDocs, noteDocs, recentSearches, search, suggest, tokens } from '../lib/search'
import { recentlyViewed, recommendations } from '../lib/progress'
import { useData } from '../lib/store'

function Highlight({ text, q }: { text: string; q: string }) {
  const toks = tokens(q).filter((t) => t.length > 1)
  if (!toks.length) return <>{text}</>
  const re = new RegExp(`(${toks.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return (
    <>
      {text.split(re).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}
    </>
  )
}

export default function Search() {
  const nav = useNavigate()
  const data = useData()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [filter, setFilter] = useState(params.get('f') ?? 'all')
  const [recent, setRecent] = useState(recentSearches)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!params.get('q')) input.current?.focus()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const docs = useMemo(() => [...contentDocs(), ...noteDocs(data.notes)], [data.notes])
  const types = FILTERS.find((f) => f.id === filter)?.types ?? []
  const results = useMemo(() => search(q, docs, types), [q, docs, types])
  const sugg = useMemo(() => (q.trim().length >= 1 ? suggest(q, docs, 5).filter((d) => d.title.toLowerCase() !== q.trim().toLowerCase()) : []), [q, docs])

  const commit = (v: string) => {
    setQ(v)
    setParams(v ? { q: v, f: filter } : {}, { replace: true })
    addRecentSearch(v)
    setRecent(recentSearches())
  }
  const counts = useMemo(() => {
    const all = search(q, docs, null, 500)
    return Object.fromEntries(FILTERS.map((f) => [f.id, f.types.length ? all.filter((r) => f.types.includes(r.doc.type)).length : all.length]))
  }, [q, docs])

  const viewed = recentlyViewed(data, 5)
  const recs = recommendations(data, 4)

  return (
    <div className="flex min-h-full flex-col">
      <header className="pt-safe sticky top-0 z-20 border-b border-line/70 bg-bg/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-2 px-2">
          <IconButton label="Back" onClick={() => nav(-1)}>
            <ArrowUpLeft size={22} className="-rotate-45" />
          </IconButton>
          <form
            className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent"
            onSubmit={(e) => {
              e.preventDefault()
              commit(q)
              input.current?.blur()
            }}
            role="search"
          >
            <SearchIcon size={18} className="text-muted" aria-hidden />
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onBlur={() => q.trim() && commit(q)}
              placeholder="Search everything"
              aria-label="Search everything"
              enterKeyHint="search"
              className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/70"
            />
            {q && (
              <button type="button" aria-label="Clear search" onClick={() => (setQ(''), setParams({}, { replace: true }), input.current?.focus())} className="text-muted">
                <X size={18} />
              </button>
            )}
          </form>
        </div>
        {q.trim() && (
          <div className="no-scrollbar mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label="Filter results">
            {FILTERS.filter((f) => f.id === 'all' || counts[f.id] > 0 || f.id === filter).map((f) => (
              <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label} <span className="text-xs opacity-70">{counts[f.id]}</span>
              </Chip>
            ))}
          </div>
        )}
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-28">
        {!q.trim() ? (
          <>
            {recent.length > 0 && (
              <Section
                title="Recent searches"
                action={
                  <button type="button" className="text-sm text-muted" onClick={() => (clearRecentSearches(), setRecent([]))}>
                    Clear
                  </button>
                }
              >
                <div className="flex flex-wrap gap-2">
                  {recent.map((r) => (
                    <Chip key={r} onClick={() => commit(r)}>
                      <Clock size={14} /> {r}
                    </Chip>
                  ))}
                </div>
              </Section>
            )}
            <Section title="Popular learning topics">
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((p) => (
                  <Chip key={p} onClick={() => commit(p)}>
                    <TrendingUp size={14} /> {p}
                  </Chip>
                ))}
              </div>
            </Section>
            {viewed.length > 0 && (
              <Section title="Recently viewed">
                <List>
                  {viewed.map((a) => (
                    <ArticleRow key={a.id} a={a} showKind />
                  ))}
                </List>
              </Section>
            )}
            {recs.length > 0 && (
              <Section title="Related to what you have been reading">
                <List>
                  {recs.map((a) => (
                    <ArticleRow key={a.id} a={a} showKind />
                  ))}
                </List>
              </Section>
            )}
          </>
        ) : (
          <>
            {sugg.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2" aria-label="Suggestions">
                {sugg.map((s) => (
                  <button key={s.id} type="button" onClick={() => commit(s.title)} className="rounded-full bg-surface-2 px-3 py-1.5 text-sm">
                    {s.title}
                  </button>
                ))}
              </div>
            )}
            {results.length === 0 ? (
              <Empty icon={<SearchIcon size={28} />} title={`No results for "${q}"`} text="Check the spelling, try a shorter word, an English word, or another filter." />
            ) : (
              <List>
                {results.map(({ doc, snippet }) => (
                  <button
                    key={doc.type + doc.id}
                    type="button"
                    onClick={() => {
                      commit(q)
                      nav(doc.to)
                    }}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left active:bg-surface-2"
                  >
                    <KindIcon kind={doc.type} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        <Highlight text={doc.title} q={q} />
                      </span>
                      <span className="block truncate text-xs text-muted">{doc.sub}</span>
                      {snippet && (
                        <span className="mt-0.5 line-clamp-2 text-xs text-muted">
                          <Highlight text={snippet} q={q} />
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </List>
            )}
          </>
        )}
      </main>
    </div>
  )
}
