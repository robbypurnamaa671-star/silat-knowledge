import { Play } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, FieldError, Label, Notice, NumberInput, Page, Select, Toggle, confirmDialog } from '../components/ui'
import { TRAINING_CATEGORIES } from '../content'
import { unlockAudio } from '../lib/alerts'
import { setSettings, useSettings } from '../lib/store'
import { buildIntervalSteps, createRun, fmtDuration, loadRun, saveRun } from '../lib/timer'

const KEY = 'silat-knowledge:interval'
const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { work: String(v.work ?? 60), rest: String(v.rest ?? 30), rounds: String(v.rounds ?? 5), category: typeof v.category === 'string' ? v.category : 'stance' }
  } catch {
    return { work: '60', rest: '30', rounds: '5', category: 'stance' }
  }
}
const int = (s: string) => (/^\d+$/.test(s.trim()) ? parseInt(s, 10) : NaN)

export default function IntervalTimer() {
  const nav = useNavigate()
  const settings = useSettings()
  const [v, setV] = useState(load)
  const [err, setErr] = useState<Record<string, string>>({})
  const w = int(v.work)
  const r = int(v.rest)
  const n = int(v.rounds)
  const total = w > 0 && n > 0 ? w * n + (r >= 0 ? r * (n - 1) : 0) : 0

  const start = async () => {
    const e: Record<string, string> = {}
    if (!(w >= 5 && w <= 3600)) e.work = 'Work time must be 5–3600 seconds.'
    if (!(r >= 0 && r <= 600)) e.rest = 'Rest must be 0–600 seconds.'
    if (!(n >= 1 && n <= 50)) e.rounds = 'Rounds must be 1–50.'
    setErr(e)
    if (Object.keys(e).length) return
    const existing = loadRun()
    if (existing && !(await confirmDialog({ title: 'Replace unfinished session?', text: `"${existing.name}" is still unfinished. Starting the timer discards it.`, confirm: 'Discard and start', danger: true }))) return
    localStorage.setItem(KEY, JSON.stringify({ work: w, rest: r, rounds: n, category: v.category }))
    unlockAudio()
    saveRun(createRun({ sessionId: '', name: 'Interval timer', category: v.category, steps: buildIntervalSteps(w, r, n) }))
    nav('/training/run')
  }

  return (
    <Page title="Simple timer" subtitle="Countdown, rest and rounds" back>
      <div className="grid grid-cols-2 gap-3">
        <Label label="Work">
          <NumberInput value={v.work} onChange={(x) => setV({ ...v, work: x })} unit="sec" decimal={false} invalid={!!err.work} ariaLabel="Work seconds" />
          <FieldError msg={err.work} />
        </Label>
        <Label label="Rest">
          <NumberInput value={v.rest} onChange={(x) => setV({ ...v, rest: x })} unit="sec" decimal={false} invalid={!!err.rest} ariaLabel="Rest seconds" />
          <FieldError msg={err.rest} />
        </Label>
      </div>
      <Label label="Rounds">
        <NumberInput value={v.rounds} onChange={(x) => setV({ ...v, rounds: x })} decimal={false} invalid={!!err.rounds} ariaLabel="Rounds" />
        <FieldError msg={err.rounds} />
      </Label>
      <Label label="Log as" hint="Used for your training history when you save.">
        <Select value={v.category} onChange={(c) => setV({ ...v, category: c })} options={TRAINING_CATEGORIES.map((c) => ({ value: c.id, label: c.title }))} />
      </Label>
      <div className="mb-2 rounded-2xl border border-line bg-surface px-4">
        <Toggle checked={settings.sound} onChange={(s) => setSettings({ sound: s })} label="Sound alerts" hint="Beeps at each change and in the last 3 seconds" />
        <Toggle checked={settings.vibration} onChange={(s) => setSettings({ vibration: s })} label="Vibration alerts" />
      </div>
      <p className="mb-4 text-center text-sm text-muted">{total > 0 ? `Total about ${fmtDuration(total)}` : ' '}</p>
      <Button variant="primary" size="lg" className="w-full" icon={<Play size={20} />} onClick={start}>
        Start timer
      </Button>
      <Notice tone="info" className="mt-5">
        The timer works offline and keeps correct time if you switch apps. Leaving the timer screen pauses it; you can resume from the Training page.
      </Notice>
    </Page>
  )
}
