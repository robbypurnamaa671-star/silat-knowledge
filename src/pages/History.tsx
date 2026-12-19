import { CheckCircle2, CircleDashed, History as HistoryIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import BarChart from '../components/BarChart'
import { List } from '../components/bits'
import { Button, Card, Empty, Page, Section, Segmented, Stat } from '../components/ui'
import { articleById } from '../content'
import { parseDate, todayISO, toISODate } from '../lib/date'
import { lastNDays, lastNMonths, thisWeek, totals, weeklyFrequency } from '../lib/stats'
import { useData, useSettings } from '../lib/store'
import { fmtDuration } from '../lib/timer'
import { catTitle } from '../lib/training'

export default function History() {
  const nav = useNavigate()
  const data = useData()
  const settings = useSettings()
  const [range, setRange] = useState<'week' | 'month' | 'months'>('week')
  const logs = [...data.logs].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  const t = totals(data.logs)
  const week = thisWeek(data.logs)
  const today = todayISO()

  const bars =
    range === 'week'
      ? lastNDays(data.logs, 7).map((d) => ({ key: d.day, label: parseDate(d.day).toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2), value: d.minutes, detail: `${parseDate(d.day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}: ${d.minutes} min in ${d.sessions} session(s)`, highlight: d.day === today }))
      : range === 'month'
        ? lastNDays(data.logs, 30).map((d, i) => ({ key: d.day, label: i % 5 === 4 ? String(parseDate(d.day).getDate()) : '', value: d.minutes, detail: `${parseDate(d.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: ${d.minutes} min in ${d.sessions} session(s)`, highlight: d.day === today }))
        : lastNMonths(data.logs, 6).map((m, i, arr) => ({ key: m.key, label: m.label, value: m.sessions, detail: `${m.label}: ${m.sessions} session(s), ${m.minutes} min`, highlight: i === arr.length - 1 }))

  // group logs by month
  const groups = new Map<string, typeof logs>()
  for (const l of logs) {
    const k = new Date(l.startedAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    groups.set(k, [...(groups.get(k) ?? []), l])
  }

  return (
    <Page title="Training history" back>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Sessions" value={t.sessions} sub={`${t.completed} completed`} />
        <Stat label="Training time" value={fmtDuration(t.minutes * 60)} sub="active, all time" />
        <Stat label="Training days" value={t.days} />
        <Stat label="Frequency" value={`${weeklyFrequency(data.logs)}/wk`} sub="last 4 weeks" />
      </div>
      <Card className="mb-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="text-sm font-semibold">{range === 'months' ? 'Sessions per month' : 'Active minutes per day'}</div>
          <span className="text-xs text-muted">
            This week: {week.sessions}/{settings.weeklyGoal}
          </span>
        </div>
        <Segmented
          value={range}
          onChange={setRange}
          className="mb-3"
          options={[
            { value: 'week', label: '7 days' },
            { value: 'month', label: '30 days' },
            { value: 'months', label: '6 months' },
          ]}
        />
        <BarChart bars={bars} unit={range === 'months' ? 'sessions' : 'min'} title={range === 'months' ? 'Sessions per month' : 'Active minutes per day'} />
      </Card>

      {t.topExercises.length > 0 && (
        <Section title="Most practised exercises">
          <List>
            {t.topExercises.map(([id, n]) => (
              <button key={id} type="button" onClick={() => articleById.has(id) && nav(`/a/${id}`)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left active:bg-surface-2">
                <span className="truncate">{articleById.get(id)?.title ?? 'Removed exercise'}</span>
                <span className="text-sm text-muted">{n}×</span>
              </button>
            ))}
          </List>
        </Section>
      )}

      {logs.length === 0 ? (
        <Empty icon={<HistoryIcon size={28} />} title="No training recorded yet" text="Finish a session or the simple timer and save it to see it here." action={<Button variant="primary" onClick={() => nav('/training')}>Go to Training</Button>} />
      ) : (
        [...groups.entries()].map(([k, ls]) => (
          <Section key={k} title={k}>
            <List>
              {ls.map((l) => (
                <button key={l.id} type="button" onClick={() => nav(`/training/log/${l.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  {l.completed ? <CheckCircle2 size={20} className="shrink-0 text-good" aria-label="Completed" /> : <CircleDashed size={20} className="shrink-0 text-warn" aria-label="Partial" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{l.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {parseDate(toISODate(new Date(l.startedAt))).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · {catTitle(l.category)}
                      {l.completed ? '' : ' · partial'}
                    </span>
                  </span>
                  <span className="text-sm text-muted">{fmtDuration(l.activeSec)}</span>
                </button>
              ))}
            </List>
          </Section>
        ))
      )}
    </Page>
  )
}
