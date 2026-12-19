// ---------- bundled educational content ----------

export type Kind =
  | 'lesson' // Silat Fundamentals (intro, principles, vocabulary)
  | 'stance'
  | 'footwork'
  | 'technique'
  | 'style'
  | 'culture' // history & cultural heritage
  | 'philosophy'
  | 'competition'
  | 'safety'
  | 'exercise' // training exercise library

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

/** How a piece of content should be read. Shown as a label on every page. */
export type Scope =
  | 'general' // general educational explanation, not tied to one school
  | 'school' // describes a specific style, school or organization
  | 'competition' // modern sport rules, which change over time
  | 'history' // historical / cultural account, may include oral tradition

/** Practice guidance shown on technique, stance and exercise pages. */
export type PracticeMode = 'solo' | 'solo-careful' | 'partner-supervised' | 'reference'

export interface Section {
  h: string
  p?: string[]
  l?: string[]
  tone?: 'warn' | 'note'
}

export interface Article {
  id: string
  kind: Kind
  cat: string
  title: string
  /** Indonesian or alternative name, shown under the title. */
  alt?: string
  summary: string
  difficulty?: Difficulty
  tags: string[]
  related: string[]
  facts?: [string, string][]
  sections: Section[]
  mistakes?: string[]
  diagram?: string
  image?: string
  scope: Scope
  practice?: PracticeMode
  sources: string[]
  reviewed: string
  /** Training exercises only. */
  exercise?: { mode: 'time' | 'reps'; seconds: number; reps: number; sets: number }
}

export interface Category {
  id: string
  kind: Kind
  title: string
  blurb: string
  icon: string
}

export interface GlossaryTerm {
  id: string
  term: string
  alt: string[]
  cat: string
  short: string
  detail: string
  related: string[]
  articles: string[]
}

export interface SourceRef {
  id: string
  title: string
  publisher: string
  year?: string
  url?: string
  note?: string
}

// ---------- user data (IndexedDB) ----------

export type Status = 'in_progress' | 'completed'

export interface ProgressRec {
  id: string // article id
  status: Status
  views: number
  firstViewedAt: string
  lastViewedAt: string
  completedAt: string
  updatedAt: string
}

export interface Favorite {
  id: string // the saved item's id: article id or `term:<id>`
  createdAt: string
}

export interface NoteLink {
  type: 'article' | 'term' | 'session' | 'log'
  id: string
}

export interface Note {
  id: string
  title: string
  body: string
  kind: 'note' | 'observation'
  link: NoteLink | null
  createdAt: string
  updatedAt: string
}

export interface Collection {
  id: string
  name: string
  description: string
  items: string[]
  createdAt: string
  updatedAt: string
}

export interface SessionExercise {
  key: string
  exerciseId: string
  mode: 'time' | 'reps'
  seconds: number
  reps: number
  sets: number
}

export interface TrainingSession {
  id: string
  name: string
  category: string
  difficulty: Difficulty
  exercises: SessionExercise[]
  restSec: number
  notes: string
  createdAt: string
  updatedAt: string
}

export interface TrainingLog {
  id: string
  sessionId: string
  name: string
  category: string
  startedAt: string
  endedAt: string
  activeSec: number
  exercises: string[]
  completed: boolean
  notes: string
  createdAt: string
}

export interface DayActivity {
  id: string // YYYY-MM-DD
  views: number
  completed: number
}

export interface AppData {
  progress: ProgressRec[]
  favorites: Favorite[]
  notes: Note[]
  collections: Collection[]
  sessions: TrainingSession[]
  logs: TrainingLog[]
  activity: DayActivity[]
}

export type CollectionName = keyof AppData
export const COLLECTIONS: CollectionName[] = ['progress', 'favorites', 'notes', 'collections', 'sessions', 'logs', 'activity']

export interface Settings {
  theme: 'system' | 'light' | 'dark'
  name: string
  sound: boolean
  vibration: boolean
  weeklyGoal: number
  onboarded: boolean
}
