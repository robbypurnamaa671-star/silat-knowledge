import { Award, Flame, Lock } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ArticleRow, List, Ring } from '../components/bits'
import { Button, Card, Empty, Notice, Page, ProgressBar, Section, Segmented, Stat, confirmDialog } from '../components/ui'
import { CATEGORIES, articleById } from '../content'
import { achievements, bestStreak, catProgress, inProgress, learningStreak, overallProgress, recentlyViewed } from '../lib/progress'
import { clearRecent, forgetProgress, useData } from '../lib/store'
import { totals } from '../lib/stats'
import { cx } from '../lib/util'

export default function ProgressPage() {
  const nav = useNavigate()
  const data = useData()
  const [tab, setTab] = useState<'overview' | 'lessons' | 'milestones'>('overview')
  const o = overallProgress(data)
  const ach = achievements(data)
  const done = data.progress.filter((p) => p.status === 'completed' && articleById.has(p.id) && articleById.get(p.id)!.kind !== 'exercise').sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  const prog = inProgress(data)
  const recent = recentlyViewed(data, 15)
  const t = totals(data.logs)
  return (
    <Page title="Learning progress" back>
      <Segmented
        value={tab}
        onChange={setTab}
        className="mb-4"
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'lessons', label: 'Lessons' },
          { value: 'milestones', label: 'Milestones' },
        ]}
      />
      {tab === 'overview' && (
        <>
          <Card className="mb-4 flex items-center gap-4">
            <Ring pct={o.pct} size={76} stroke={8} />
            <div>
              <div className="text-lg font-bold">
                {o.done} of {o.total}
              </div>
              <div className="text-sm text-muted">pages completed across the library</div>
            </div>
          </Card>
          <div className="mb-5 grid grid-cols-2 gap-2">
            <Stat label="Learning streak" value={`${learningStreak(data)} days`} sub={`Best: ${bestStreak(data)} days`} icon={<Flame size={14} className="text-earth" />} />
            <Stat label="Milestones" value={`${ach.filter((a) => a.done).length}/${ach.length}`} icon={<Award size={14} className="text-gold" />} />
            <Stat label="In progress" value={prog.length} />
            <Stat label="Training sessions" value={t.sessions} sub={`${t.minutes} min total`} />
          </div>
          <Section title="By category">
            <List>
              {CATEGORIES.filter((c) => c.kind !== 'exercise').map((c) => {
                const p = catProgress(data, c.id)
                return (
                  <button key={c.id} type="button" onClick={() => nav(`/c/${c.id}`)} className="block w-full px-4 py-3 text-left active:bg-surface-2">
                    <span className="mb-1.5 flex justify-between gap-2 text-sm">
                      <span className="truncate font-medium">{c.title}</span>
                      <span className="text-muted">
                        {p.done}/{p.total}
                      </span>
                    </span>
                    <ProgressBar pct={p.pct} tone={p.pct === 100 ? 'good' : 'accent'} />
                  </button>
                )
              })}
            </List>
          </Section>
        </>
      )}
      {tab === 'lessons' && (
        <>
          <Section title={`In progress (${prog.length})`}>
            {prog.length ? (
              <List>
                {prog.map((a) => (
                  <ArticleRow key={a.id} a={a} showKind right={<button type="button" className="px-2 text-xs text-muted" onClick={(e) => (e.stopPropagation(), forgetProgress(a.id))} aria-label={`Remove ${a.title} from in progress`}>Remove</button>} />
                ))}
              </List>
            ) : (
              <p className="text-sm text-muted">Nothing in progress. Lessons you open appear here until you mark them completed.</p>
            )}
          </Section>
          <Section title={`Completed (${done.length})`}>
            {done.length ? (
              <List>
                {done.map((p) => (
                  <ArticleRow key={p.id} a={articleById.get(p.id)!} showKind done />
                ))}
              </List>
            ) : (
              <Empty title="No completed lessons yet" text="Use 'Mark as completed' at the end of a lesson." action={<Button variant="primary" onClick={() => nav('/c/intro')}>Start with the basics</Button>} />
            )}
          </Section>
          <Section
            title="Recently viewed"
            action={
              recent.length > 0 && (
                <button
                  type="button"
                  className="text-sm font-medium text-accent-strong dark:text-accent"
                  onClick={async () => {
                    if (await confirmDialog({ title: 'Clear recently viewed?', text: 'Completion status is kept.', confirm: 'Clear' })) clearRecent()
                  }}
                >
                  Clear
                </button>
              )
            }
          >
            {recent.length ? (
              <List>
                {recent.map((a) => (
                  <ArticleRow key={a.id} a={a} showKind />
                ))}
              </List>
            ) : (
              <p className="text-sm text-muted">No recently viewed pages.</p>
            )}
          </Section>
        </>
      )}
      {tab === 'milestones' && (
        <>
          <Notice tone="info" className="mb-4">
            Milestones are personal learning markers inside this app. They are not martial arts ranks, belts, gradings or certifications.
          </Notice>
          <div className="grid grid-cols-1 gap-2">
            {ach.map((a) => (
              <Card key={a.id} className={cx('flex items-center gap-3 p-3.5', !a.done && 'opacity-80')}>
                <span className={cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-full', a.done ? 'bg-gold text-white' : 'bg-surface-2 text-muted')}>{a.done ? <Award size={22} /> : <Lock size={18} />}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{a.title}</div>
                  <div className="text-xs text-muted">{a.text}</div>
                  {!a.done && <ProgressBar pct={(a.have / a.need) * 100} className="mt-1.5" />}
                </div>
                <span className="text-xs font-medium text-muted">{a.done ? 'Achieved' : `${a.have}/${a.need}`}</span>
              </Card>
            ))}
          </div>
        </>
      )}
    </Page>
  )
}
