// Offline full-text search across bundled content, glossary and personal notes.
import { ARTICLES, GLOSSARY, KIND_LABEL } from '../content'
import type { Article, Kind, Note } from './types'

export type ResultType = Kind | 'term' | 'note'

export interface SearchDoc {
  id: string
  type: ResultType
  title: string
  sub: string
  to: string
  // normalized fields
  nTitle: string
  nAlt: string
  nTags: string
  nSummary: string
  nBody: string
  body: string
}

export interface SearchResult {
  doc: SearchDoc
  score: number
  snippet: string
}

/** Lowercase, strip accents, treat hyphens/punctuation as spaces. "Kuda-kuda" → "kuda kuda". */
export function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function tokens(q: string): string[] {
  return [...new Set(norm(q).split(' ').filter((t) => t.length > 0))]
}

const articleText = (a: Article) => a.sections.flatMap((s) => [s.h, ...(s.p ?? []), ...(s.l ?? [])]).concat(a.mistakes ?? [], (a.facts ?? []).flat()).join(' ')

function articleDoc(a: Article): SearchDoc {
  return {
    id: a.id,
    type: a.kind,
    title: a.title,
    sub: a.alt ? `${KIND_LABEL[a.kind]} · ${a.alt}` : KIND_LABEL[a.kind],
    to: `/a/${a.id}`,
    nTitle: norm(a.title),
    nAlt: norm(a.alt ?? ''),
    nTags: norm(a.tags.join(' ')),
    nSummary: norm(a.summary),
    nBody: norm(articleText(a)),
    body: articleText(a),
  }
}

let staticDocs: SearchDoc[] | null = null
export function contentDocs(): SearchDoc[] {
  if (!staticDocs)
    staticDocs = [
      ...ARTICLES.map(articleDoc),
      ...GLOSSARY.map((g) => ({
        id: g.id,
        type: 'term' as const,
        title: g.term,
        sub: `Glossary · ${g.short}`,
        to: `/glossary/${g.id}`,
        nTitle: norm(g.term),
        nAlt: norm(g.alt.join(' ')),
        nTags: norm(g.cat),
        nSummary: norm(g.short),
        nBody: norm(g.detail),
        body: g.detail,
      })),
    ]
  return staticDocs
}

export function noteDocs(notes: Note[]): SearchDoc[] {
  return notes.map((n) => ({
    id: n.id,
    type: 'note' as const,
    title: n.title || 'Untitled note',
    sub: n.kind === 'observation' ? 'Training observation' : 'Personal note',
    to: `/notes/${n.id}`,
    nTitle: norm(n.title),
    nAlt: '',
    nTags: '',
    nSummary: '',
    nBody: norm(n.body),
    body: n.body,
  }))
}

// Word-start match: "kuda" matches "kuda kuda depan" but "uda" does not match "kuda".
const has = (field: string, t: string) => field.startsWith(t) || field.includes(' ' + t)

function scoreDoc(d: SearchDoc, toks: string[], phrase: string): number {
  let total = 0
  for (const t of toks) {
    let s = 0
    if (d.nTitle === t) s = 30
    else if (d.nTitle.startsWith(t)) s = 14
    else if (has(d.nTitle, t)) s = 10
    else if (has(d.nAlt, t)) s = 8
    else if (has(d.nTags, t)) s = 6
    else if (has(d.nSummary, t)) s = 4
    else if (has(d.nBody, t)) s = 1.5
    if (!s) return 0 // every word must match somewhere
    total += s
  }
  if (toks.length > 1 && d.nTitle.includes(phrase)) total += 15
  if (toks.length > 1 && d.nAlt.includes(phrase)) total += d.nAlt === phrase ? 25 : 8
  return total
}

function snippet(d: SearchDoc, raw: string, toks: string[]): string {
  // Snippet from the original text around the first matching word, unless the summary already matches.
  if (toks.some((t) => has(d.nSummary, t)) || !raw) return ''
  const lower = d.body.toLowerCase()
  const i = toks.map((t) => lower.indexOf(t)).filter((x) => x >= 0).sort((a, b) => a - b)[0]
  if (i === undefined) return ''
  const start = Math.max(0, lower.lastIndexOf(' ', Math.max(0, i - 40)) + 1)
  const text = d.body.slice(start, start + 130).replace(/\s+/g, ' ')
  return (start > 0 ? '…' : '') + text + (start + 130 < d.body.length ? '…' : '')
}

export function search(query: string, docs: SearchDoc[], types?: ResultType[] | null, limit = 60): SearchResult[] {
  const toks = tokens(query)
  if (!toks.length) return []
  const phrase = toks.join(' ')
  const out: SearchResult[] = []
  for (const d of docs) {
    if (types && types.length && !types.includes(d.type)) continue
    const score = scoreDoc(d, toks, phrase)
    if (score > 0) out.push({ doc: d, score, snippet: snippet(d, query, toks) })
  }
  return out.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title)).slice(0, limit)
}

/** Title completions for the search box. */
export function suggest(query: string, docs: SearchDoc[], limit = 6): SearchDoc[] {
  const q = norm(query)
  if (q.length < 1) return []
  const starts = docs.filter((d) => d.nTitle.startsWith(q) || d.nAlt.startsWith(q))
  const contains = docs.filter((d) => !starts.includes(d) && has(d.nTitle, q))
  return [...starts, ...contains].slice(0, limit)
}

export const FILTERS: { id: string; label: string; types: ResultType[] }[] = [
  { id: 'all', label: 'All', types: [] },
  { id: 'technique', label: 'Techniques', types: ['technique'] },
  { id: 'stance', label: 'Stances', types: ['stance'] },
  { id: 'footwork', label: 'Footwork', types: ['footwork'] },
  { id: 'lesson', label: 'Lessons', types: ['lesson'] },
  { id: 'style', label: 'Styles', types: ['style'] },
  { id: 'history', label: 'History & philosophy', types: ['culture', 'philosophy'] },
  { id: 'rules', label: 'Rules & safety', types: ['competition', 'safety'] },
  { id: 'term', label: 'Glossary', types: ['term'] },
  { id: 'exercise', label: 'Exercises', types: ['exercise'] },
  { id: 'note', label: 'My notes', types: ['note'] },
]

export const POPULAR = ['kuda-kuda', 'tendangan sabit', 'tangkisan', 'jurus', 'Cimande', 'scoring', 'breathing', 'warm-up', 'elakan', 'UNESCO']

// ---------- recent searches (localStorage) ----------
const RECENT_KEY = 'silat-knowledge:recent-searches'
export function recentSearches(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 8) : []
  } catch {
    return []
  }
}
export function addRecentSearch(q: string) {
  const t = q.trim()
  if (t.length < 2) return
  const next = [t, ...recentSearches().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 8)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
}
export function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_KEY)
  } catch {
    /* ignore */
  }
}
