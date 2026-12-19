import { BookOpen, ChevronRight, Dumbbell, Flame, Hand, Landmark, Languages, Lightbulb, Search, Settings as SettingsIcon, Star, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router'
import BarChart from '../components/BarChart'
import { ArticleRow, DifficultyBadge, KindIcon, List, Ring } from '../components/bits'
import { Logo } from '../components/Logo'
import { Card, IconButton, ProgressBar, Section } from '../components/ui'
import { ARTICLES, CATEGORIES, articleById, resolveItem } from '../content'
import { tipOfDay } from '../content/tips'
import { fmtLongToday, parseDate, todayISO } from '../lib/date'
import { catProgress, continueLearning, learningStreak, overallProgress, recentlyViewed, recommendations } from '../lib/progress'
import { lastNDays, thisWeek } from '../lib/stats'
import { useData, useSettings } from '../lib/store'

const QUICK = [
  { label: 'Explore Techniques', to: '/techniques', icon: Hand },
  { label: 'Learn Silat Basics', to: '/c/intro', icon: BookOpen },
  { label: 'Browse Silat History', to: '/c/history', icon: Landmark },
  { label: 'Start Training', to: '/training', icon: Dumbbell },
  { label: 'Open Glossary', to: '/glossary', icon: Languages },
  { label: 'View Favorites', to: '/favorites', icon: Star },
]

const FEATURE_POOL = ARTICLES.filter((a) => ['technique', 'stance', 'footwork'].includes(a.kind) && a.practice !== 'reference')

function greeting() {
  const h = new Date().getHours()
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'
}

export default function Home() {
  const nav = useNavigate()
  const data = useData()
  const settings = useSettings()
  const tip = tipOfDay()
  const tipArticle = articleById.get(tip.link)
  const cont = continueLearning(data)
  const dayN = Math.floor(parseDate(todayISO()).getTime() / 86400000)
  const featured = FEATURE_POOL[(dayN * 7) % FEATURE_POOL.length]
  const recent = recentlyViewed(data, 5)
  const favs = [...data.favorites].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((f) => ({ f, r: resolveItem(f.id) })).filter((x) => x.r).slice(0, 4)
  const overall = overallProgress(data)
  const streak = learningStreak(data)
  const week = thisWeek(data.logs)
  const days = lastNDays(data.logs, 7)
  const recs = recommendations(data, 3)
  // Recommended categories: learning categories with the most left to discover.
  const recCats = CATEGORIES.filter((c) => !['exercise'].includes(c.kind))
    .map((c) => ({ c, p: catProgress(data, c.id) }))
    .filter((x) => x.p.pct < 100)
    .sort((a, b) => a.p.pct - b.p.pct || CATEGORIES.indexOf(a.c) - CATEGORIES.indexOf(b.c))
    .slice(0, 3)

  return (
    <div className="pb-28">
      <header className="hero pt-safe relative overflow-hidden text-white">
        <div className="hero-pattern absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 pt-3 pb-5">
          <div className="flex items-center gap-2">
            <Logo size={34} />
            <span className="flex-1 text-sm font-semibold tracking-wide text-white/90">Silat Knowledge</span>
            <IconButton label="Settings" className="text-white active:bg-white/10" onClick={() => nav('/settings')}>
              <SettingsIcon size={21} />
            </IconButton>
          </div>
          <p className="mt-4 text-sm text-white/75">{fmtLongToday()}</p>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting()}
            {settings.name ? `, ${settings.name}` : ''}
          </h1>
          <p className="mt-0.5 text-sm text-white/80">Welcome back to your silat learning library.</p>
          <button type="button" onClick={() => nav('/search')} className="mt-4 flex h-12 w-full items-center gap-3 rounded-xl bg-white/12 px-4 text-left text-white/80 ring-1 ring-white/20 active:bg-white/20">
            <Search size={19} />
            <span className="flex-1 text-[15px]">Search techniques, terms, styles…</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-4">
        <Card className="mb-5 border-gold/30 bg-gold-soft/40" onClick={() => nav(`/a/${tip.link}`)}>
          <div className="flex gap-3">
            <Lightbulb size={20} className="mt-0.5 shrink-0 text-gold" aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-gold">Daily silat knowledge</div>
              <p className="mt-1 text-[15px] leading-snug">{tip.text}</p>
              {tipArticle && <p className="mt-1.5 text-xs font-medium text-accent-strong dark:text-accent">Read: {tipArticle.title} →</p>}
            </div>
          </div>
        </Card>

        {cont && (
          <Section title="Continue learning">
            <Card onClick={() => nav(`/a/${cont.article.id}`)}>
              <div className="flex items-center gap-3">
                <KindIcon kind={cont.article.kind} cat={cont.article.cat} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-muted">{cont.reason === 'resume' ? 'Pick up where you left off' : cont.reason === 'start' ? 'Start here' : 'Up next'}</div>
                  <div className="truncate font-semibold">{cont.article.title}</div>
                  <div className="truncate text-xs text-muted">{cont.article.summary}</div>
                </div>
                <ChevronRight size={18} className="text-muted" />
              </div>
            </Card>
          </Section>
        )}

        <Section title="Quick actions">
          <div className="grid grid-cols-3 gap-2">
            {QUICK.map(({ label, to, icon: Icon }) => (
              <button key={to} type="button" onClick={() => nav(to)} className="card-shadow flex min-h-[86px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface px-1 py-3 text-center transition active:scale-[0.97]">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-strong dark:text-accent">
                  <Icon size={19} />
                </span>
                <span className="text-[12px] font-medium leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </Section>

        {featured && (
          <Section title="Featured technique">
            <Card onClick={() => nav(`/a/${featured.id}`)}>
              <div className="flex gap-3">
                <KindIcon kind={featured.kind} cat={featured.cat} size={48} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{featured.title}</div>
                  {featured.alt && <div className="text-xs text-muted">{featured.alt}</div>}
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{featured.summary}</p>
                  <div className="mt-2">
                    <DifficultyBadge d={featured.difficulty} />
                  </div>
                </div>
              </div>
            </Card>
          </Section>
        )}

        <Section title="Your progress" action={<button type="button" className="text-sm font-medium text-accent-strong dark:text-accent" onClick={() => nav('/progress')}>Details</button>}>
          <div className="grid grid-cols-2 gap-2">
            <Card className="flex items-center gap-3 p-3.5" onClick={() => nav('/progress')}>
              <Ring pct={overall.pct} size={52} />
              <div className="min-w-0">
                <div className="text-xs text-muted">Lessons</div>
                <div className="font-bold">
                  {overall.done}/{overall.total}
                </div>
                <div className="text-xs text-muted">completed</div>
              </div>
            </Card>
            <Card className="p-3.5" onClick={() => nav('/progress')}>
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <Flame size={14} className="text-earth" /> Learning streak
              </div>
              <div className="mt-1 text-xl font-bold">
                {streak} {streak === 1 ? 'day' : 'days'}
              </div>
              <div className="text-xs text-muted">{streak ? 'Keep it gentle and steady' : 'Open a lesson to start'}</div>
            </Card>
          </div>
          <Card className="mt-2" onClick={() => nav('/training/history')}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted">Training this week</div>
                <div className="font-semibold">
                  {week.sessions} of {settings.weeklyGoal} planned sessions · {week.minutes} min
                </div>
              </div>
              <Trophy size={20} className={week.sessions >= settings.weeklyGoal ? 'text-gold' : 'text-muted'} />
            </div>
            <ProgressBar pct={Math.min(100, (week.sessions / settings.weeklyGoal) * 100)} className="mt-2" tone="good" />
            <div className="mt-3">
              <BarChart
                title="Training minutes, last 7 days"
                unit="min"
                height={110}
                bars={days.map((d) => ({ key: d.day, label: parseDate(d.day).toLocaleDateString('en-GB', { weekday: 'narrow' }), value: d.minutes, detail: `${parseDate(d.day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}: ${d.minutes} min, ${d.sessions} session(s)`, highlight: d.day === todayISO() }))}
              />
            </div>
          </Card>
        </Section>

        {recent.length > 0 && (
          <Section title="Recently viewed">
            <List>
              {recent.map((a) => (
                <ArticleRow key={a.id} a={a} showKind />
              ))}
            </List>
          </Section>
        )}

        {favs.length > 0 && (
          <Section title="Saved favorites" action={<button type="button" className="text-sm font-medium text-accent-strong dark:text-accent" onClick={() => nav('/favorites')}>All</button>}>
            <List>
              {favs.map(({ f, r }) => (
                <button key={f.id} type="button" onClick={() => nav(r!.to)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <KindIcon kind={r!.kind} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{r!.title}</span>
                    <span className="block truncate text-xs text-muted">{r!.sub}</span>
                  </span>
                  <Star size={16} className="fill-gold text-gold" aria-hidden />
                </button>
              ))}
            </List>
          </Section>
        )}

        {recs.length > 0 && (
          <Section title="Recommended for you">
            <List>
              {recs.map((a) => (
                <ArticleRow key={a.id} a={a} showKind />
              ))}
            </List>
          </Section>
        )}

        <Section title="Recommended categories">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {recCats.map(({ c, p }) => (
              <Card key={c.id} className="p-3.5" onClick={() => nav(`/c/${c.id}`)}>
                <div className="flex items-center gap-3">
                  <KindIcon kind={c.kind} cat={c.id} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{c.title}</div>
                    <div className="truncate text-xs text-muted">{c.blurb}</div>
                  </div>
                </div>
                <ProgressBar pct={p.pct} className="mt-2.5" />
                <div className="mt-1 text-xs text-muted">
                  {p.done}/{p.total} completed
                </div>
              </Card>
            ))}
          </div>
        </Section>
      </main>
    </div>
  )
}
