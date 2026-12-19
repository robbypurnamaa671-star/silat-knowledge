import { CheckCircle2, ChevronRight, Search } from 'lucide-react'
import { useNavigate } from 'react-router'
import { KindIcon, Ring } from '../components/bits'
import { Card, IconButton, Notice, Page, ProgressBar, Section } from '../components/ui'
import { categoryById } from '../content'
import { catProgress, continueLearning, overallProgress } from '../lib/progress'
import { useData } from '../lib/store'
import type { AppData } from '../lib/types'

const PATH = ['intro', 'principles', 'vocabulary']
const DEEPER = ['stances', 'footwork', 'history', 'philosophy', 'styles', 'competition', 'safety']

function groupProgress(d: AppData, id: string) {
  if (id === 'philosophy') {
    const a = catProgress(d, 'values')
    const b = catProgress(d, 'tradition')
    const done = a.done + b.done
    const total = a.total + b.total
    return { done, total, pct: Math.round((done / total) * 100) }
  }
  return catProgress(d, id)
}

export default function Learn() {
  const nav = useNavigate()
  const data = useData()
  const overall = overallProgress(data)
  const cont = continueLearning(data)
  return (
    <Page
      title="Learn"
      subtitle="Silat fundamentals and knowledge library"
      actions={
        <IconButton label="Search" onClick={() => nav('/search')}>
          <Search size={21} />
        </IconButton>
      }
    >
      <Card className="mb-5 flex items-center gap-4">
        <Ring pct={overall.pct} size={64} />
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Your learning</div>
          <div className="text-sm text-muted">
            {overall.done} of {overall.total} pages completed
          </div>
          {cont && (
            <button type="button" onClick={() => nav(`/a/${cont.article.id}`)} className="mt-1 block max-w-full truncate text-left text-sm font-medium text-accent-strong dark:text-accent">
              {cont.reason === 'resume' ? 'Continue' : 'Next'}: {cont.article.title} →
            </button>
          )}
        </div>
      </Card>

      <Section title="Silat fundamentals">
        <ol className="space-y-2">
          {PATH.map((id, i) => {
            const c = categoryById.get(id)!
            const p = catProgress(data, id)
            return (
              <li key={id}>
                <Card onClick={() => nav(`/c/${id}`)}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-ink">{p.pct === 100 ? <CheckCircle2 size={20} /> : String.fromCharCode(65 + i)}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{c.title}</div>
                      <div className="truncate text-xs text-muted">{c.blurb}</div>
                      <ProgressBar pct={p.pct} className="mt-2" />
                    </div>
                    <span className="shrink-0 text-xs text-muted">
                      {p.done}/{p.total}
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-muted" />
                  </div>
                </Card>
              </li>
            )
          })}
        </ol>
      </Section>

      <Section title="Go deeper">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DEEPER.map((id) => {
            const c = id === 'philosophy' ? { title: 'Philosophy & traditions', blurb: 'Values, the guru, etiquette and training culture.', kind: 'philosophy' as const, id: 'values' } : categoryById.get(id)!
            const p = groupProgress(data, id)
            return (
              <Card key={id} className="p-3.5" onClick={() => nav(`/c/${id}`)}>
                <div className="flex items-center gap-3">
                  <KindIcon kind={c.kind} cat={c.id} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{c.title}</div>
                    <div className="truncate text-xs text-muted">{c.blurb}</div>
                  </div>
                  <span className="text-xs text-muted">
                    {p.done}/{p.total}
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      </Section>

      <Notice tone="info">Mark a page as completed at the bottom of each lesson. Opening a page adds it to "in progress".</Notice>
    </Page>
  )
}
