import {
  AlertTriangle, BookMarked, BookOpen, Check, CheckCircle2, Compass, Dumbbell, Footprints, Hand, Heart, Info, Landmark, Languages, Leaf, Map, Move, Repeat,
  RotateCw, Scale, Shield, ShieldCheck, Shuffle, Sprout, Star, StretchHorizontal, Trophy, User, Users, Waypoints, Wind, Zap, type LucideIcon,
} from 'lucide-react'
import { useNavigate } from 'react-router'
import { KIND_LABEL, categoryById } from '../content'
import { isFavorite, toggleFavorite, useData } from '../lib/store'
import { toast } from '../lib/toast'
import type { Article, Difficulty, Kind, PracticeMode, Scope } from '../lib/types'
import { cx } from '../lib/util'
import { Badge, IconButton } from './ui'

export const ICONS: Record<string, LucideIcon> = {
  BookOpen, Compass, Languages, Footprints, Move, Shield, Hand, Zap, Wind, Waypoints, Map, Landmark, Heart, Users, Trophy, ShieldCheck,
  Sprout, Scale, StretchHorizontal, RotateCw, Shuffle, Dumbbell, Repeat, Leaf, BookMarked, User, Star,
}

const KIND_ICON: Record<Kind | 'term' | 'note', LucideIcon> = {
  lesson: BookOpen, stance: Footprints, footwork: Move, technique: Hand, style: Map, culture: Landmark, philosophy: Heart, competition: Trophy, safety: ShieldCheck, exercise: Dumbbell, term: Languages, note: BookMarked,
}

export function KindIcon({ kind, cat, size = 40 }: { kind: Kind | 'term' | 'note'; cat?: string; size?: number }) {
  const named = cat ? categoryById.get(cat)?.icon : undefined
  const Icon = (named && ICONS[named]) || KIND_ICON[kind]
  const tone = kind === 'safety' || kind === 'competition' ? 'bg-earth-soft text-earth' : kind === 'culture' || kind === 'philosophy' || kind === 'style' || kind === 'term' ? 'bg-gold-soft text-gold' : 'bg-accent-soft text-accent-strong dark:text-accent'
  return (
    <span className={cx('inline-flex shrink-0 items-center justify-center rounded-xl', tone)} style={{ width: size, height: size }} aria-hidden>
      <Icon size={Math.round(size * 0.5)} />
    </span>
  )
}

export const DIFF_LABEL: Record<Difficulty, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }

export function DifficultyBadge({ d }: { d?: Difficulty }) {
  if (!d) return null
  const dots = d === 'beginner' ? 1 : d === 'intermediate' ? 2 : 3
  return (
    <Badge tone={d === 'advanced' ? 'warn' : d === 'intermediate' ? 'aqua' : 'accent'}>
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3].map((i) => (
          <span key={i} className={cx('h-1.5 w-1.5 rounded-full', i <= dots ? 'bg-current' : 'bg-current opacity-25')} />
        ))}
      </span>
      {DIFF_LABEL[d]}
    </Badge>
  )
}

export const SCOPE_INFO: Record<Scope, { label: string; text: string }> = {
  general: { label: 'General explanation', text: 'General educational content shared by many schools. Not the curriculum of a specific perguruan.' },
  school: { label: 'School / style specific', text: 'Describes a specific style, tradition or organization. The school itself is the authority on its own material.' },
  competition: { label: 'Competition rules', text: 'Modern sport rules. They change over time and differ from traditional practice.' },
  history: { label: 'History & culture', text: 'Historical or cultural account. Older history often relies on oral tradition.' },
}

export function ScopeBadge({ scope }: { scope: Scope }) {
  return (
    <Badge tone={scope === 'school' ? 'aqua' : scope === 'competition' ? 'warn' : 'muted'}>
      <Info size={12} aria-hidden />
      {SCOPE_INFO[scope].label}
    </Badge>
  )
}

export const PRACTICE_INFO: Record<PracticeMode, { label: string; text: string; tone: 'tip' | 'info' | 'warn' | 'danger' }> = {
  solo: { label: 'Suitable for solo practice', text: 'Practise alone in a clear, safe space at a controlled pace. Partner work still needs a qualified instructor.', tone: 'tip' },
  'solo-careful': { label: 'Solo practice with care', text: 'Warm up first, start slowly and at low height or speed, and never snap joints straight. Partner and pad work only under a qualified instructor.', tone: 'info' },
  'partner-supervised': { label: 'Supervised partner practice only', text: 'This is practised with a partner only under a qualified instructor, on suitable mats, at an agreed intensity.', tone: 'warn' },
  reference: { label: 'Educational reference only', text: 'Do not practise this on another person without a qualified instructor. It is described here so you understand the concept, not as practice instructions.', tone: 'danger' },
}

export function PracticeBadge({ mode }: { mode?: PracticeMode }) {
  if (!mode) return null
  const Icon = mode === 'reference' || mode === 'partner-supervised' ? AlertTriangle : CheckCircle2
  return (
    <Badge tone={mode === 'reference' ? 'danger' : mode === 'partner-supervised' ? 'warn' : 'good'}>
      <Icon size={12} aria-hidden />
      {PRACTICE_INFO[mode].label}
    </Badge>
  )
}

export function FavButton({ id, title }: { id: string; title: string }) {
  useData()
  const fav = isFavorite(id)
  return (
    <IconButton
      label={fav ? `Remove ${title} from favorites` : `Save ${title} to favorites`}
      aria-pressed={fav}
      onClick={async () => {
        const now = await toggleFavorite(id)
        toast(now ? 'Saved to favorites' : 'Removed from favorites')
      }}
    >
      <Star size={21} className={fav ? 'fill-gold text-gold' : ''} />
    </IconButton>
  )
}

/** List row for any article. */
export function ArticleRow({ a, showKind, right, done }: { a: Article; showKind?: boolean; right?: React.ReactNode; done?: boolean }) {
  const nav = useNavigate()
  return (
    <button type="button" onClick={() => nav(`/a/${a.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition active:bg-surface-2">
      <KindIcon kind={a.kind} cat={a.cat} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[15px] font-medium">{a.title}</span>
          {done && (
            <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-good text-white" title="Completed">
              <Check size={11} strokeWidth={3} />
              <span className="sr-only">completed</span>
            </span>
          )}
        </span>
        <span className="block truncate text-xs text-muted">{showKind ? `${KIND_LABEL[a.kind]}${a.alt ? ` · ${a.alt}` : ''}` : a.alt || a.summary}</span>
      </span>
      {right}
    </button>
  )
}

export function List({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx('card-shadow divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface', className)}>{children}</div>
}

export function Ring({ pct, size = 56, stroke = 6, label }: { pct: number; size?: number; stroke?: number; label?: React.ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${pct}% complete`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-surface-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-gold)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} className="bar-fill" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">{label ?? `${pct}%`}</span>
    </div>
  )
}
