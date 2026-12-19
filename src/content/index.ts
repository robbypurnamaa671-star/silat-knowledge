// Content registry. All educational content is bundled with the app, separate from the UI.
import type { Article, Category, Kind } from '../lib/types'
import { CULTURE, PHILOSOPHY } from './culture'
import { EXERCISES, TRAINING_CATEGORIES } from './exercises'
import { INTRO, PRINCIPLES, VOCAB } from './fundamentals'
import { GLOSSARY, GLOSSARY_CATS } from './glossary'
import { COMPETITION, SAFETY } from './rules-safety'
import { FOOTWORK, STANCES } from './stances'
import { STYLES } from './styles'
import { TECHNIQUES } from './techniques'

export { GLOSSARY, GLOSSARY_CATS, TRAINING_CATEGORIES }

export const CATEGORIES: Category[] = [
  { id: 'intro', kind: 'lesson', title: 'Introduction to Pencak Silat', blurb: 'What silat is, where it comes from and why it matters.', icon: 'BookOpen' },
  { id: 'principles', kind: 'lesson', title: 'Basic principles', blurb: 'Balance, distance, timing, breathing and more.', icon: 'Compass' },
  { id: 'vocabulary', kind: 'lesson', title: 'Basic silat vocabulary', blurb: 'The first words every pesilat learns.', icon: 'Languages' },
  { id: 'stances', kind: 'stance', title: 'Stances', blurb: 'Kuda-kuda and postures with diagrams.', icon: 'Footprints' },
  { id: 'footwork', kind: 'footwork', title: 'Footwork & movement', blurb: 'Steps, patterns and distance.', icon: 'Move' },
  { id: 'defense', kind: 'technique', title: 'Defensive techniques', blurb: 'Tangkisan, elakan, hindaran and positioning.', icon: 'Shield' },
  { id: 'hand', kind: 'technique', title: 'Hand techniques', blurb: 'Pukulan, open hands and hand positioning.', icon: 'Hand' },
  { id: 'leg', kind: 'technique', title: 'Leg techniques', blurb: 'Kicking concepts and basic kicks.', icon: 'Zap' },
  { id: 'sweep', kind: 'technique', title: 'Sweeps & takedown concepts', blurb: 'Concepts only; supervised practice.', icon: 'Wind' },
  { id: 'forms', kind: 'technique', title: 'Forms & sequences', blurb: 'Jurus and movement sequences.', icon: 'Waypoints' },
  { id: 'styles', kind: 'style', title: 'Silat styles & traditions', blurb: 'Regional traditions, styles and organizations.', icon: 'Map' },
  { id: 'history', kind: 'culture', title: 'History & culture', blurb: 'Key dates, UNESCO, music, ceremonies, weapons.', icon: 'Landmark' },
  { id: 'values', kind: 'philosophy', title: 'Values', blurb: 'Respect, discipline, humility, self-control…', icon: 'Heart' },
  { id: 'tradition', kind: 'philosophy', title: 'Training traditions', blurb: 'The guru, etiquette and training culture.', icon: 'Users' },
  { id: 'competition', kind: 'competition', title: 'Competition rules', blurb: 'Tanding and the artistic categories.', icon: 'Trophy' },
  { id: 'safety', kind: 'safety', title: 'Safety guide', blurb: 'Warm-up, supervision, partner practice, recovery.', icon: 'ShieldCheck' },
  ...TRAINING_CATEGORIES.map((c) => ({ id: c.id, kind: 'exercise' as Kind, title: c.title, blurb: '', icon: c.icon })),
]

export const ARTICLES: Article[] = [
  ...INTRO,
  ...PRINCIPLES,
  ...VOCAB,
  ...STANCES,
  ...FOOTWORK,
  ...TECHNIQUES,
  ...STYLES,
  ...CULTURE,
  ...PHILOSOPHY,
  ...COMPETITION,
  ...SAFETY,
  ...EXERCISES,
]

export const articleById = new Map(ARTICLES.map((a) => [a.id, a]))
export const termById = new Map(GLOSSARY.map((t) => [t.id, t]))
export const categoryById = new Map(CATEGORIES.map((c) => [c.id, c]))

export const articlesIn = (cat: string) => ARTICLES.filter((a) => a.cat === cat)
export const articlesOfKind = (k: Kind) => ARTICLES.filter((a) => a.kind === k)

/** Fundamentals = the three Learn categories that make up the beginner path. */
export const FUNDAMENTAL_CATS = ['intro', 'principles', 'vocabulary']
export const FUNDAMENTAL_IDS = ARTICLES.filter((a) => FUNDAMENTAL_CATS.includes(a.cat)).map((a) => a.id)

export const KIND_LABEL: Record<Kind, string> = {
  lesson: 'Lesson',
  stance: 'Stance',
  footwork: 'Footwork',
  technique: 'Technique',
  style: 'Style',
  culture: 'History & culture',
  philosophy: 'Philosophy',
  competition: 'Competition',
  safety: 'Safety',
  exercise: 'Exercise',
}

/** Learnable content (everything except training exercises) counts towards progress. */
export const LEARNABLE = ARTICLES.filter((a) => a.kind !== 'exercise')

/** Where an article lives, for breadcrumbs and "back to" links. */
export function hubFor(a: Article): { label: string; to: string } {
  switch (a.kind) {
    case 'lesson':
    case 'culture':
    case 'philosophy':
    case 'competition':
    case 'safety':
    case 'style':
      return { label: categoryById.get(a.cat)?.title ?? 'Learn', to: `/c/${a.cat}` }
    case 'stance':
    case 'footwork':
    case 'technique':
      return { label: categoryById.get(a.cat)?.title ?? 'Techniques', to: `/c/${a.cat}` }
    case 'exercise':
      return { label: 'Exercise library', to: '/training/exercises' }
  }
}

/** Resolve any saved item id (article or `g-` glossary term) to a title and link. */
export function resolveItem(id: string): { title: string; sub: string; to: string; kind: Kind | 'term' } | null {
  const a = articleById.get(id)
  if (a) return { title: a.title, sub: a.alt ? `${KIND_LABEL[a.kind]} · ${a.alt}` : KIND_LABEL[a.kind], to: `/a/${a.id}`, kind: a.kind }
  const t = termById.get(id)
  if (t) return { title: t.term, sub: `Glossary · ${t.short}`, to: `/glossary/${t.id}`, kind: 'term' }
  return null
}
