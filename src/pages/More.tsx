import { BarChart3, BookMarked, Heart, Landmark, Languages, Library, Map, NotebookPen, Settings, ShieldCheck, Star, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router'
import { List } from '../components/bits'
import { Logo } from '../components/Logo'
import { MenuRow, Page, Section } from '../components/ui'
import { GLOSSARY, articlesIn } from '../content'
import { useData } from '../lib/store'

export default function More() {
  const nav = useNavigate()
  const data = useData()
  return (
    <Page title="More">
      <Section title="Knowledge">
        <List>
          <MenuRow icon={<Map size={20} />} title="Silat Styles" sub={`${articlesIn('styles').length} profiles of traditions and organizations`} onClick={() => nav('/c/styles')} />
          <MenuRow icon={<Landmark size={20} />} title="History and Culture" sub="Key dates, UNESCO, music, ceremonies" onClick={() => nav('/c/history')} />
          <MenuRow icon={<Heart size={20} />} title="Philosophy" sub="Values and training traditions" onClick={() => nav('/c/philosophy')} />
          <MenuRow icon={<Trophy size={20} />} title="Competition Rules" sub="Tanding, Tunggal, Ganda, Regu" onClick={() => nav('/c/competition')} />
          <MenuRow icon={<Languages size={20} />} title="Glossary" sub={`${GLOSSARY.length} terms`} onClick={() => nav('/glossary')} />
          <MenuRow icon={<ShieldCheck size={20} />} title="Safety Guide" sub="Warm-up, supervision, partner practice" onClick={() => nav('/c/safety')} />
        </List>
      </Section>
      <Section title="Personal">
        <List>
          <MenuRow icon={<Star size={20} />} title="Favorites" sub={`${data.favorites.length} saved · ${data.collections.length} collections`} onClick={() => nav('/favorites')} />
          <MenuRow icon={<NotebookPen size={20} />} title="Personal Notes" sub={`${data.notes.length} notes`} onClick={() => nav('/notes')} />
          <MenuRow icon={<BarChart3 size={20} />} title="Learning Progress" sub="Completed lessons, streaks, milestones" onClick={() => nav('/progress')} />
        </List>
      </Section>
      <Section title="App">
        <List>
          <MenuRow icon={<Settings size={20} />} title="Settings" sub="Theme, timer alerts, backup and restore" onClick={() => nav('/settings')} />
          <MenuRow icon={<Library size={20} />} title="Sources and references" sub="Where the content comes from" onClick={() => nav('/sources')} />
          <MenuRow icon={<BookMarked size={20} />} title="Training history" sub={`${data.logs.length} entries`} onClick={() => nav('/training/history')} />
        </List>
      </Section>
      <div className="mt-8 flex flex-col items-center gap-2 text-center text-xs text-muted">
        <Logo size={40} />
        <p>
          Silat Knowledge 1.0 · Works fully offline.
          <br />
          Your data stays on this device.
        </p>
      </div>
    </Page>
  )
}
