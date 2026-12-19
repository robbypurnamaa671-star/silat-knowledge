import { Bell, Database, Download, History, Moon, Trash2, Upload, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Input, Label, Notice, Page, Section, Segmented, Toggle, confirmDialog } from '../components/ui'
import { alert, unlockAudio } from '../lib/alerts'
import { deleteSnapshot, listSnapshots, usingFallback, type Snapshot } from '../lib/db'
import { exportFile, readFileText } from '../lib/share'
import { cleanSettings, clearAllData, getData, restoreData, setSettings, useData, useSettings } from '../lib/store'
import { toast } from '../lib/toast'
import { countRecords, makeBackup, parseBackup } from '../lib/validate'
import { todayISO } from '../lib/date'

export default function Settings() {
  const nav = useNavigate()
  const s = useSettings()
  const data = useData()
  const file = useRef<HTMLInputElement>(null)
  const [snaps, setSnaps] = useState<Snapshot[]>([])
  const [name, setName] = useState(s.name)
  const refreshSnaps = () => listSnapshots().then(setSnaps).catch(() => setSnaps([]))
  useEffect(() => {
    refreshSnaps()
  }, [])

  const doExport = async () => {
    const json = JSON.stringify(makeBackup(getData(), s), null, 1)
    const msg = await exportFile(`silat-knowledge-backup-${todayISO()}.json`, json)
    toast(msg)
  }

  const doImport = async (f: File) => {
    try {
      if (f.size > 20 * 1024 * 1024) throw new Error('This file is too large to be a Silat Knowledge backup.')
      const parsed = parseBackup(await readFileText(f))
      const n = countRecords(parsed.data)
      const ok = await confirmDialog({
        title: 'Restore this backup?',
        text: `It contains ${n} record(s)${parsed.exportedAt ? ` from ${new Date(parsed.exportedAt).toLocaleString('en-GB')}` : ''}${parsed.dropped ? `; ${parsed.dropped} damaged record(s) will be skipped` : ''}. Your current data (${countRecords(getData())} records) will be replaced. A safety copy of it is kept on this device.`,
        confirm: 'Restore',
        danger: true,
      })
      if (!ok) return
      if (await restoreData(parsed.data, 'Before restoring a backup')) {
        if (parsed.settings) {
          const st = cleanSettings(parsed.settings)
          setSettings({ ...st, onboarded: true })
          setName(st.name)
        }
        toast('Backup restored')
        refreshSnaps()
      } else toast('Restore failed. Your data was not changed.', 'error')
    } catch (e) {
      toast((e as Error).message || 'This file could not be restored.', 'error')
    }
  }

  return (
    <Page title="Settings" back>
      <Section title="Profile">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <Label label="Your name (optional)" hint="Used only for the greeting on the dashboard.">
            <div className="flex gap-2">
              <Input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              <Button
                disabled={name.trim() === s.name}
                onClick={() => {
                  setSettings({ name: name.trim() })
                  toast('Saved')
                }}
                icon={<User size={16} />}
              >
                Save
              </Button>
            </div>
          </Label>
        </div>
      </Section>

      <Section title="Appearance">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <Label label="Theme" group>
            <Segmented
              value={s.theme}
              onChange={(theme) => setSettings({ theme })}
              options={[
                { value: 'system', label: 'System' },
                { value: 'light', label: 'Light' },
                { value: 'dark', label: <span className="inline-flex items-center gap-1"><Moon size={14} /> Dark</span> },
              ]}
            />
          </Label>
        </div>
      </Section>

      <Section title="Training">
        <div className="rounded-2xl border border-line bg-surface px-4 pt-1 pb-4">
          <Toggle checked={s.sound} onChange={(v) => setSettings({ sound: v })} label="Timer sound" hint="Short beeps when a step changes" />
          <Toggle checked={s.vibration} onChange={(v) => setSettings({ vibration: v })} label="Timer vibration" />
          <Button
            size="sm"
            icon={<Bell size={16} />}
            onClick={() => {
              unlockAudio()
              setTimeout(() => alert('work'), 50)
            }}
          >
            Test alert
          </Button>
          <div className="mt-4">
            <Label label={`Weekly training goal: ${s.weeklyGoal} session${s.weeklyGoal > 1 ? 's' : ''}`} hint="A moderate number with rest days in between is enough for steady progress." group>
              <Segmented value={String(s.weeklyGoal)} onChange={(v) => setSettings({ weeklyGoal: Number(v) })} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: String(n) }))} />
            </Label>
          </div>
        </div>
      </Section>

      <Section title="Your data">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="mb-3 text-sm text-muted">
            <Database size={14} className="mr-1 inline" />
            {countRecords(data)} records on this device: {data.notes.length} notes, {data.favorites.length} favorites, {data.collections.length} collections, {data.sessions.length} sessions, {data.logs.length} training entries.
          </p>
          {usingFallback() && (
            <Notice tone="warn" className="mb-3">
              This device's database is unavailable, so data is kept in simpler browser storage. Export a backup regularly.
            </Notice>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button icon={<Download size={18} />} onClick={doExport}>
              Export backup
            </Button>
            <Button icon={<Upload size={18} />} onClick={() => file.current?.click()}>
              Restore backup
            </Button>
          </div>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) doImport(f)
            }}
          />
          <p className="mt-2 text-xs text-muted">The backup is a JSON file with your progress, favorites, notes, collections, sessions and history. Keep it somewhere safe, for example in your cloud drive.</p>
        </div>
      </Section>

      {snaps.length > 0 && (
        <Section title="Safety copies">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="mb-3 text-xs text-muted">Taken automatically before a restore or a full clear. The latest 5 are kept on this device.</p>
            <ul className="space-y-2">
              {snaps.map((sn) => (
                <li key={sn.id} className="flex items-center gap-2 text-sm">
                  <History size={16} className="shrink-0 text-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{sn.reason}</span>
                    <span className="block text-xs text-muted">
                      {new Date(sn.createdAt).toLocaleString('en-GB')} · {Object.values(sn.counts).reduce((a, b) => a + b, 0)} records
                    </span>
                  </span>
                  <Button
                    size="sm"
                    onClick={async () => {
                      if (!(await confirmDialog({ title: 'Go back to this safety copy?', text: 'Your current data will be replaced (and kept as a new safety copy).', confirm: 'Restore', danger: true }))) return
                      if (await restoreData(sn.data, 'Before restoring a safety copy')) {
                        toast('Safety copy restored')
                        refreshSnaps()
                      } else toast('Restore failed', 'error')
                    }}
                  >
                    Restore
                  </Button>
                  <Button size="sm" variant="ghost" aria-label="Delete safety copy" onClick={async () => (await deleteSnapshot(sn.id), refreshSnaps())}>
                    <Trash2 size={16} />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      <Section title="Danger zone">
        <Button
          variant="danger"
          className="w-full"
          icon={<Trash2 size={18} />}
          onClick={async () => {
            if (!(await confirmDialog({ title: 'Clear all your data?', text: 'Progress, favorites, notes, collections, sessions and training history will be removed from this device. A safety copy is kept. Educational content is not affected.', confirm: 'Clear everything', danger: true }))) return
            if (await clearAllData()) {
              toast('All data cleared')
              refreshSnaps()
            }
          }}
        >
          Clear all data
        </Button>
      </Section>

      <Section title="About">
        <div className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
          <p className="mb-2">Silat Knowledge 1.0. Works fully offline. No account, no cloud, no tracking or analytics.</p>
          <p className="mb-3">This app supports learning; it does not replace a qualified teacher, and it gives no medical advice. App milestones are not martial arts ranks or certifications.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => nav('/sources')}>
              Sources and references
            </Button>
            <Button size="sm" onClick={() => nav('/c/safety')}>
              Safety guide
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSettings({ onboarded: false })}>
              Show welcome again
            </Button>
          </div>
        </div>
      </Section>
    </Page>
  )
}
