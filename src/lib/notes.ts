import { articleById, termById } from '../content'
import type { AppData, NoteLink } from './types'

/** Describe what a note is linked to. Returns null when the target no longer exists. */
export function linkInfo(link: NoteLink | null, data: AppData): { title: string; to: string; label: string } | null {
  if (!link) return null
  if (link.type === 'article') {
    const a = articleById.get(link.id)
    return a ? { title: a.title, to: `/a/${a.id}`, label: 'Linked page' } : null
  }
  if (link.type === 'term') {
    const t = termById.get(link.id)
    return t ? { title: t.term, to: `/glossary/${t.id}`, label: 'Linked term' } : null
  }
  if (link.type === 'session') {
    const s = data.sessions.find((x) => x.id === link.id)
    return s ? { title: s.name, to: `/training/s/${s.id}`, label: 'Linked training session' } : null
  }
  const l = data.logs.find((x) => x.id === link.id)
  return l ? { title: `${l.name}, ${new Date(l.startedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`, to: `/training/log/${l.id}`, label: 'Linked training entry' } : null
}
