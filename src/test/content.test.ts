import { describe, expect, it } from 'vitest'
import { ARTICLES, CATEGORIES, GLOSSARY, articleById, termById, GLOSSARY_CATS } from '../content'
import { sourceById } from '../content/sources'
import { TIPS } from '../content/tips'
import { DIAGRAMS } from '../components/diagram-ids'

describe('content integrity', () => {
  it('has unique ids across articles and glossary', () => {
    const ids = [...ARTICLES.map((a) => a.id), ...GLOSSARY.map((g) => g.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('every related id, source id, category, diagram and tip link resolves', () => {
    const bad: string[] = []
    const cats = new Set(CATEGORIES.map((c) => c.id))
    for (const a of ARTICLES) {
      if (!cats.has(a.cat)) bad.push(`${a.id}: cat ${a.cat}`)
      for (const r of a.related) if (!articleById.has(r) && !termById.has(r)) bad.push(`${a.id}: related ${r}`)
      if (a.related.includes(a.id)) bad.push(`${a.id}: relates to itself`)
      for (const s of a.sources) if (!sourceById.has(s)) bad.push(`${a.id}: source ${s}`)
      if (a.diagram && !DIAGRAMS.includes(a.diagram)) bad.push(`${a.id}: diagram ${a.diagram}`)
      if (!a.sections.length) bad.push(`${a.id}: no sections`)
      if (!a.summary || !a.title) bad.push(`${a.id}: missing title/summary`)
    }
    const gcats = new Set(GLOSSARY_CATS.map((c) => c.id))
    for (const g of GLOSSARY) {
      if (!gcats.has(g.cat)) bad.push(`${g.id}: cat`)
      for (const r of g.related) if (!termById.has(r)) bad.push(`${g.id}: related ${r}`)
      for (const r of g.articles) if (!articleById.has(r)) bad.push(`${g.id}: article ${r}`)
    }
    for (const t of TIPS) if (!articleById.has(t.link)) bad.push(`tip: ${t.link}`)
    expect(bad).toEqual([])
  })
  it('every non-empty category and the required glossary terms exist', () => {
    for (const c of CATEGORIES) expect(ARTICLES.some((a) => a.cat === c.id), c.id).toBe(true)
    const terms = GLOSSARY.map((g) => g.term.toLowerCase())
    for (const t of ['pencak', 'silat', 'jurus', 'kuda-kuda', 'sikap pasang', 'langkah', 'tangkisan', 'elakan', 'hindaran', 'pukulan', 'tendangan', 'sapuan', 'kuncian', 'jatuhan', 'guru', 'perguruan', 'tanding', 'seni'])
      expect(terms, t).toContain(t)
  })
  it('risky techniques are never marked as solo practice', () => {
    for (const a of ARTICLES.filter((x) => x.cat === 'sweep')) expect(['reference', 'partner-supervised']).toContain(a.practice)
  })
  it('exercises have sane defaults', () => {
    for (const a of ARTICLES.filter((x) => x.kind === 'exercise')) {
      expect(a.exercise).toBeTruthy()
      expect(a.exercise!.seconds).toBeGreaterThanOrEqual(5)
      expect(a.exercise!.sets).toBeLessThanOrEqual(5)
    }
  })
})
