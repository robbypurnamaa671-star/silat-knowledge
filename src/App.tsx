import { App as CapApp } from '@capacitor/app'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { BookOpen, Dumbbell, Hand, House, LayoutGrid } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import Onboarding from './components/Onboarding'
import { ConfirmHost, Toasts } from './components/ui'
import { popBackHandler } from './lib/back'
import { startupDropped, useSettings, useStorageError } from './lib/store'
import { toast } from './lib/toast'
import { cx } from './lib/util'
import Home from './pages/Home'
import Learn from './pages/Learn'
import Techniques from './pages/Techniques'
import Training from './pages/Training'
import More from './pages/More'
import ArticlePage from './pages/ArticlePage'
import CategoryPage from './pages/CategoryPage'

// Lazy screens. All chunks are fetched once the app is idle, so every screen also
// opens instantly and works with no connection in a normal browser.
const loaders = {
  SessionForm: () => import('./pages/SessionForm'),
  SessionDetail: () => import('./pages/SessionDetail'),
  Runner: () => import('./pages/Runner'),
  IntervalTimer: () => import('./pages/IntervalTimer'),
  History: () => import('./pages/History'),
  LogDetail: () => import('./pages/LogDetail'),
  Exercises: () => import('./pages/Exercises'),
  Glossary: () => import('./pages/Glossary'),
  GlossaryTerm: () => import('./pages/GlossaryTerm'),
  Favorites: () => import('./pages/Favorites'),
  CollectionPage: () => import('./pages/CollectionPage'),
  Notes: () => import('./pages/Notes'),
  NoteEditor: () => import('./pages/NoteEditor'),
  ProgressPage: () => import('./pages/ProgressPage'),
  Settings: () => import('./pages/Settings'),
  Search: () => import('./pages/Search'),
  Sources: () => import('./pages/Sources'),
}
const SessionForm = lazy(loaders.SessionForm)
const SessionDetail = lazy(loaders.SessionDetail)
const Runner = lazy(loaders.Runner)
const IntervalTimer = lazy(loaders.IntervalTimer)
const History = lazy(loaders.History)
const LogDetail = lazy(loaders.LogDetail)
const Exercises = lazy(loaders.Exercises)
const Glossary = lazy(loaders.Glossary)
const GlossaryTerm = lazy(loaders.GlossaryTerm)
const Favorites = lazy(loaders.Favorites)
const CollectionPage = lazy(loaders.CollectionPage)
const Notes = lazy(loaders.Notes)
const NoteEditor = lazy(loaders.NoteEditor)
const ProgressPage = lazy(loaders.ProgressPage)
const Settings = lazy(loaders.Settings)
const Search = lazy(loaders.Search)
const Sources = lazy(loaders.Sources)

function usePreloadScreens() {
  useEffect(() => {
    const run = () => Object.values(loaders).forEach((l) => l().catch(() => {}))
    const t = setTimeout(run, 1200)
    return () => clearTimeout(t)
  }, [])
}

const MORE_ROUTES = ['/more', '/c/styles', '/c/history', '/c/philosophy', '/c/competition', '/c/safety', '/glossary', '/favorites', '/collections', '/notes', '/progress', '/settings', '/sources']
const TECH_CATS = ['stances', 'footwork', 'defense', 'hand', 'leg', 'sweep', 'forms']

const TABS = [
  { to: '/', label: 'Home', icon: House, match: (p: string) => p === '/' || p === '/search' },
  { to: '/learn', label: 'Learn', icon: BookOpen, match: (p: string) => p.startsWith('/learn') || ['intro', 'principles', 'vocabulary'].some((c) => p === `/c/${c}`) },
  { to: '/techniques', label: 'Techniques', icon: Hand, match: (p: string) => p.startsWith('/techniques') || TECH_CATS.some((c) => p === `/c/${c}`) },
  { to: '/training', label: 'Training', icon: Dumbbell, match: (p: string) => p.startsWith('/training') },
  { to: '/more', label: 'More', icon: LayoutGrid, match: (p: string) => MORE_ROUTES.some((r) => p.startsWith(r)) },
]
const ROOTS = new Set(TABS.map((t) => t.to))

function useTheme() {
  const { theme } = useSettings()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0c1411' : '#f7f4ec')
      if (Capacitor.isNativePlatform()) SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

function useAndroidBack() {
  const nav = useNavigate()
  const loc = useLocation()
  const path = useRef(loc.pathname)
  useEffect(() => {
    path.current = loc.pathname
  }, [loc.pathname])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const sub = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (popBackHandler()) return
      const p = path.current
      if (p === '/') CapApp.exitApp()
      else if (ROOTS.has(p) || !canGoBack) nav('/', { replace: true })
      else nav(-1)
    })
    return () => {
      sub.then((s) => s.remove())
    }
  }, [nav])
}

function BottomNav() {
  const { pathname } = useLocation()
  if (pathname === '/training/run') return null
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur" aria-label="Main navigation">
      <div className="mx-auto flex max-w-3xl">
        {TABS.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <Link
              key={to}
              to={to}
              replace={ROOTS.has(pathname)}
              aria-current={active ? 'page' : undefined}
              className={cx('flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium', active ? 'text-accent-strong dark:text-accent' : 'text-muted')}
            >
              <span className={cx('flex h-7 w-14 items-center justify-center rounded-full transition', active && 'bg-accent-soft')}>
                <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              </span>
              <span className="max-w-full truncate px-0.5">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function Shell() {
  useTheme()
  useAndroidBack()
  usePreloadScreens()
  const settings = useSettings()
  const storageError = useStorageError()
  const loc = useLocation()
  useEffect(() => {
    if (startupDropped > 0) toast(`${startupDropped} damaged record(s) could not be loaded and were skipped.`, 'error')
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
  return (
    <div className="px-safe min-h-full">
      {storageError && (
        <div className="pt-safe fixed inset-x-0 top-0 z-40 bg-danger px-4 py-2 text-center text-sm text-white">
          Saving to device storage failed. Free up space and export a backup in Settings.
        </div>
      )}
      <Suspense fallback={<div className="p-8 text-center text-muted">Loading…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/techniques" element={<Techniques />} />
          <Route path="/c/:cat" element={<CategoryPage />} />
          <Route path="/a/:id" element={<ArticlePage />} />
          <Route path="/training" element={<Training />} />
          <Route path="/training/new" element={<SessionForm />} />
          <Route path="/training/s/:id" element={<SessionDetail />} />
          <Route path="/training/s/:id/edit" element={<SessionForm />} />
          <Route path="/training/run" element={<Runner />} />
          <Route path="/training/timer" element={<IntervalTimer />} />
          <Route path="/training/history" element={<History />} />
          <Route path="/training/log/:id" element={<LogDetail />} />
          <Route path="/training/exercises" element={<Exercises />} />
          <Route path="/more" element={<More />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/glossary/:id" element={<GlossaryTerm />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/collections/:id" element={<CollectionPage />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/notes/new" element={<NoteEditor />} />
          <Route path="/notes/:id" element={<NoteEditor />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <BottomNav />
      <ConfirmHost />
      <Toasts />
      {!settings.onboarded && <Onboarding />}
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
