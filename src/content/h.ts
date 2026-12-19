// Small builders that keep the content files readable. Every builder returns a plain
// Article, so the UI never needs to know which builder made it.
import type { Article, Difficulty, Kind, PracticeMode, Scope, Section } from '../lib/types'

export const REVIEWED = '2026-12-19'

export const P = (h: string, ...p: string[]): Section => ({ h, p })
export const L = (h: string, l: string[]): Section => ({ h, l })
export const W = (h: string, l: string[]): Section => ({ h, l, tone: 'warn' })
export const N = (h: string, ...p: string[]): Section => ({ h, p, tone: 'note' })

interface Base {
  id: string
  cat: string
  title: string
  alt?: string
  summary: string
  difficulty?: Difficulty
  tags: string[]
  related?: string[]
  sources?: string[]
  scope?: Scope
  diagram?: string
  image?: string
}

const base = (kind: Kind, b: Base, sections: Section[], extra: Partial<Article> = {}): Article => ({
  id: b.id,
  kind,
  cat: b.cat,
  title: b.title,
  alt: b.alt,
  summary: b.summary,
  difficulty: b.difficulty,
  tags: b.tags,
  related: b.related ?? [],
  sections: sections.filter((s) => (s.p && s.p.length) || (s.l && s.l.length)),
  diagram: b.diagram,
  image: b.image,
  scope: b.scope ?? 'general',
  sources: b.sources ?? [],
  reviewed: REVIEWED,
  ...extra,
})

/** Fundamentals lesson: explanation, concepts, practical notes, beginner mistakes. */
export function lesson(b: Base & { explain: string[]; concepts: string[]; notes: string[]; mistakes: string[]; extra?: Section[] }): Article {
  return base('lesson', b, [P('Explanation', ...b.explain), L('Important concepts', b.concepts), L('Practical learning notes', b.notes), ...(b.extra ?? [])], { mistakes: b.mistakes })
}

export function stance(b: Base & { description: string[]; purpose: string; positioning: string[]; balance: string[]; mistakes: string[]; practice?: PracticeMode; extra?: Section[] }): Article {
  return base(
    'stance',
    b,
    [P('Description', ...b.description), P('Purpose', b.purpose), L('Basic body positioning', b.positioning), L('Balance considerations', b.balance), ...(b.extra ?? [])],
    { mistakes: b.mistakes, practice: b.practice ?? 'solo' },
  )
}

export function footwork(b: Base & { description: string[]; purpose: string; principles: string[]; drills: string[]; mistakes: string[]; practice?: PracticeMode }): Article {
  return base('footwork', b, [P('Description', ...b.description), P('Purpose', b.purpose), L('Movement principles', b.principles), L('How to explore it', b.drills)], {
    mistakes: b.mistakes,
    practice: b.practice ?? 'solo',
  })
}

export function technique(
  b: Base & { description: string[]; purpose: string; principles: string[]; safety: string[]; mistakes: string[]; notes: string[]; practice: PracticeMode; extra?: Section[] },
): Article {
  return base(
    'technique',
    b,
    [P('Description', ...b.description), P('Purpose', b.purpose), L('General movement principles', b.principles), W('Safety considerations', b.safety), L('Practice notes', b.notes), ...(b.extra ?? [])],
    { mistakes: b.mistakes, practice: b.practice },
  )
}

export function style(
  b: Base & { region: string; background: string[]; characteristics: string[]; culture: string[]; principles: string[]; terms: string[]; notes: string[]; certainty?: string },
): Article {
  return base(
    'style',
    { scope: 'school', ...b },
    [
      ...(b.certainty ? [N('About the sources', b.certainty)] : []),
      P('Historical background', ...b.background),
      L('General characteristics', b.characteristics),
      P('Cultural context', ...b.culture),
      L('Known training principles', b.principles),
      L('Relevant terminology', b.terms),
      L('Additional notes', b.notes),
    ],
    { facts: [['Region or origin', b.region]] },
  )
}

/** Free-form article (culture, philosophy, competition, safety). */
export function article(kind: Kind, b: Base & { sections: Section[]; mistakes?: string[]; facts?: [string, string][]; practice?: PracticeMode }): Article {
  return base(kind, b, b.sections, { mistakes: b.mistakes, facts: b.facts, practice: b.practice })
}

export function exercise(
  b: Base & { how: string[]; focus: string[]; safety: string[]; mode: 'time' | 'reps'; seconds?: number; reps?: number; sets?: number; easier?: string; practice?: PracticeMode },
): Article {
  return base('exercise', b, [L('How to do it', b.how), L('What to focus on', b.focus), W('Safety', b.safety), ...(b.easier ? [N('Make it easier', b.easier)] : [])], {
    practice: b.practice ?? 'solo',
    exercise: { mode: b.mode, seconds: b.seconds ?? 30, reps: b.reps ?? 10, sets: b.sets ?? 1 },
  })
}
