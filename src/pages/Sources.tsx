import { Notice, Page } from '../components/ui'
import { SOURCES } from '../content/sources'
import { REVIEWED } from '../content/h'
import { fmtDate } from '../lib/date'

export default function Sources() {
  return (
    <Page title="Sources and references" back>
      <Notice tone="info" className="mb-4">
        Content was last reviewed on {fmtDate(REVIEWED)}. Every page is labelled as a general explanation, school-specific, competition rules, or history and culture. Where
        sources disagree or rely on oral tradition, pages say so. Your school and qualified teachers are the authority on their own techniques and history.
      </Notice>
      <ol className="space-y-3">
        {SOURCES.map((s) => (
          <li key={s.id} className="rounded-2xl border border-line bg-surface p-4 text-sm">
            <div className="font-semibold">{s.title}</div>
            <div className="text-muted">
              {s.publisher}
              {s.year ? ` · ${s.year}` : ''}
            </div>
            {s.url && <div className="mt-1 break-all text-xs text-accent-strong dark:text-accent">{s.url}</div>}
            {s.note && <p className="mt-1.5 text-xs text-muted">{s.note}</p>}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-muted">Links are shown as text so the app never opens the internet on its own. Copy a link into your browser to visit it.</p>
    </Page>
  )
}
