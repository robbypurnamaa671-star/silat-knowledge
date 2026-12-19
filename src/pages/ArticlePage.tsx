import { AlertTriangle, BookMarked, CheckCircle2, Circle, Dumbbell, FolderPlus, Info, MoreVertical, NotebookPen, Share2, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import CollectionSheet from '../components/CollectionSheet'
import Diagram from '../components/Diagram'
import { DifficultyBadge, FavButton, KindIcon, List, PRACTICE_INFO, PracticeBadge, SCOPE_INFO, ScopeBadge } from '../components/bits'
import { ActionSheet, Badge, Button, Card, Empty, IconButton, Notice, Page, Section } from '../components/ui'
import { KIND_LABEL, articleById, hubFor, resolveItem } from '../content'
import { sourceById } from '../content/sources'
import { fmtDate } from '../lib/date'
import { shareText } from '../lib/share'
import { recordView, setCompleted, useData } from '../lib/store'
import { toast } from '../lib/toast'
import type { Article } from '../lib/types'
import { cx } from '../lib/util'

const DIAGRAM_KINDS = ['stance', 'footwork', 'technique']

function articleAsText(a: Article) {
  const parts = [a.title + (a.alt ? ` (${a.alt})` : ''), a.summary, '']
  for (const s of a.sections) {
    parts.push(s.h.toUpperCase())
    for (const p of s.p ?? []) parts.push(p)
    for (const l of s.l ?? []) parts.push(`• ${l}`)
    parts.push('')
  }
  if (a.mistakes?.length) parts.push('COMMON MISTAKES', ...a.mistakes.map((m) => `• ${m}`), '')
  parts.push('— Silat Knowledge (offline app)')
  return parts.join('\n')
}

export default function ArticlePage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const data = useData()
  const a = articleById.get(id)
  const [menu, setMenu] = useState(false)
  const [col, setCol] = useState(false)
  useEffect(() => {
    if (a) recordView(a.id)
  }, [a])

  if (!a)
    return (
      <Page title="Not found" back>
        <Empty title="This page is not available." text="It may have been removed in an app update." action={<Button onClick={() => nav('/learn')}>Go to Learn</Button>} />
      </Page>
    )

  const prog = data.progress.find((p) => p.id === a.id)
  const completed = prog?.status === 'completed'
  const notes = data.notes.filter((n) => n.link?.type === 'article' && n.link.id === a.id)
  const related = a.related.map((r) => ({ id: r, r: resolveItem(r) })).filter((x) => x.r)
  const hub = hubFor(a)
  const practice = a.practice ? PRACTICE_INFO[a.practice] : null
  const isEx = a.kind === 'exercise'

  return (
    <Page
      title={a.title}
      subtitle={hub.label}
      back
      actions={
        <>
          <FavButton id={a.id} title={a.title} />
          <IconButton label="More actions" onClick={() => setMenu(true)}>
            <MoreVertical size={21} />
          </IconButton>
        </>
      }
    >
      <article className="prose-silat">
        <div className="mb-3 flex items-start gap-3">
          <KindIcon kind={a.kind} cat={a.cat} size={48} />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold leading-tight tracking-tight">{a.title}</h2>
            {a.alt && <p className="text-sm text-muted">{a.alt}</p>}
          </div>
        </div>
        <div className="mb-3 flex flex-wrap gap-1.5">
          <Badge>{KIND_LABEL[a.kind]}</Badge>
          <DifficultyBadge d={a.difficulty} />
          <ScopeBadge scope={a.scope} />
          {completed && (
            <Badge tone="good">
              <CheckCircle2 size={12} /> Completed
            </Badge>
          )}
        </div>
        <p className="mb-4 text-[16px] leading-relaxed">{a.summary}</p>

        {a.facts && (
          <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-2xl border border-line bg-surface p-4 text-sm">
            {a.facts.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
            {a.cat && a.kind === 'technique' && (
              <>
                <dt className="text-muted">Category</dt>
                <dd className="font-medium">{hub.label}</dd>
              </>
            )}
          </dl>
        )}
        {!a.facts && a.kind === 'technique' && (
          <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-2xl border border-line bg-surface p-4 text-sm">
            <dt className="text-muted">Category</dt>
            <dd className="font-medium">{hub.label}</dd>
            <dt className="text-muted">Difficulty</dt>
            <dd className="font-medium capitalize">{a.difficulty}</dd>
          </dl>
        )}

        {practice && (
          <Notice tone={practice.tone} icon={practice.tone === 'danger' || practice.tone === 'warn' ? <AlertTriangle size={18} /> : <Info size={18} />} title={practice.label} className="mb-4">
            {practice.text}
          </Notice>
        )}

        {(a.diagram || DIAGRAM_KINDS.includes(a.kind)) && (
          <div className="mb-5">
            <Diagram id={a.diagram} title={a.title} />
          </div>
        )}

        {isEx && a.exercise && (
          <Card className="mb-5">
            <div className="flex items-center gap-3">
              <Dumbbell size={20} className="text-accent" />
              <div className="flex-1 text-sm">
                <div className="font-semibold">Suggested starting point</div>
                <div className="text-muted">
                  {a.exercise.mode === 'time' ? `${a.exercise.seconds} s` : `${a.exercise.reps} reps`} × {a.exercise.sets} set{a.exercise.sets > 1 ? 's' : ''}. Adjust to your level.
                </div>
              </div>
            </div>
            <Button variant="primary" className="mt-3 w-full" onClick={() => nav(`/training/new?ex=${a.id}`)}>
              Create a session with this exercise
            </Button>
          </Card>
        )}

        {a.sections.map((s, i) => (
          <section key={i} className={cx('mb-4', s.tone && 'rounded-2xl border p-4', s.tone === 'warn' && 'border-warn/30 bg-warn/8', s.tone === 'note' && 'border-gold/30 bg-gold-soft/40')}>
            <h3 className="!mt-0 flex items-center gap-1.5">
              {s.tone === 'warn' && <AlertTriangle size={16} className="text-warn" aria-hidden />}
              {s.tone === 'note' && <Info size={16} className="text-gold" aria-hidden />}
              {s.h}
            </h3>
            {s.p?.map((p, j) => (
              <p key={j}>{p}</p>
            ))}
            {s.l && (
              <ul>
                {s.l.map((l, j) => (
                  <li key={j}>{l}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {a.mistakes && a.mistakes.length > 0 && (
          <section className="mb-4 rounded-2xl border border-danger/20 bg-danger/5 p-4">
            <h3 className="!mt-0 flex items-center gap-1.5">
              <XCircle size={16} className="text-danger" aria-hidden />
              Common {a.kind === 'lesson' ? 'beginner ' : ''}mistakes
            </h3>
            <ul>
              {a.mistakes.map((m, j) => (
                <li key={j}>{m}</li>
              ))}
            </ul>
          </section>
        )}
      </article>

      {!isEx && (
        <div className="my-6">
          <Button
            variant={completed ? 'secondary' : 'primary'}
            size="lg"
            className="w-full"
            icon={completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
            onClick={async () => {
              await setCompleted(a.id, !completed)
              toast(completed ? 'Marked as not completed' : 'Marked as completed')
            }}
          >
            {completed ? 'Completed · tap to undo' : 'Mark as completed'}
          </Button>
        </div>
      )}

      <Section
        title="My notes"
        action={
          <button type="button" className="text-sm font-medium text-accent-strong dark:text-accent" onClick={() => nav(`/notes/new?type=article&id=${a.id}`)}>
            Add note
          </button>
        }
      >
        {notes.length ? (
          <List>
            {notes.map((n) => (
              <button key={n.id} type="button" onClick={() => nav(`/notes/${n.id}`)} className="flex w-full items-start gap-3 px-4 py-3 text-left active:bg-surface-2">
                <NotebookPen size={18} className="mt-0.5 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{n.title || 'Untitled note'}</span>
                  <span className="line-clamp-2 text-xs text-muted">{n.body}</span>
                </span>
              </button>
            ))}
          </List>
        ) : (
          <p className="text-sm text-muted">No notes on this page yet. Notes are stored only on this device.</p>
        )}
      </Section>

      {related.length > 0 && (
        <Section title="Related">
          <List>
            {related.map(({ id: rid, r }) => (
              <button key={rid} type="button" onClick={() => nav(r!.to)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                <KindIcon kind={r!.kind} cat={articleById.get(rid)?.cat} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{r!.title}</span>
                  <span className="block truncate text-xs text-muted">{r!.sub}</span>
                </span>
              </button>
            ))}
          </List>
        </Section>
      )}

      <Section title="Sources and review">
        <div className="rounded-2xl border border-line bg-surface p-4 text-sm">
          <p className="mb-2 text-muted">{SCOPE_INFO[a.scope].text}</p>
          {a.sources.length > 0 ? (
            <ul className="mb-2 space-y-2">
              {a.sources.map((s) => {
                const src = sourceById.get(s)!
                return (
                  <li key={s}>
                    <span className="font-medium">{src.title}</span>
                    <span className="text-muted">
                      {' '}
                      — {src.publisher}
                      {src.year ? `, ${src.year}` : ''}
                    </span>
                    {src.url && <span className="block break-all text-xs text-accent-strong dark:text-accent">{src.url}</span>}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mb-2">General educational content written for this app. No specific source is claimed.</p>
          )}
          <p className="text-xs text-muted">Last reviewed {fmtDate(a.reviewed)}</p>
          {a.practice && <PracticeBadge mode={a.practice} />}
        </div>
      </Section>

      <ActionSheet
        open={menu}
        onClose={() => setMenu(false)}
        title={a.title}
        actions={[
          { label: 'Add a note', icon: <NotebookPen size={20} />, onClick: () => nav(`/notes/new?type=article&id=${a.id}`) },
          { label: 'Add to a collection', icon: <FolderPlus size={20} />, onClick: () => setCol(true) },
          ...(isEx ? [{ label: 'Create a session with this exercise', icon: <Dumbbell size={20} />, onClick: () => nav(`/training/new?ex=${a.id}`) }] : []),
          {
            label: 'Share as text',
            icon: <Share2 size={20} />,
            onClick: async () => {
              const r = await shareText(a.title, articleAsText(a))
              if (r === 'copied') toast('Copied to clipboard')
              else if (r === 'failed') toast('Sharing is not available here', 'error')
            },
          },
          { label: hub.label, icon: <BookMarked size={20} />, onClick: () => nav(hub.to) },
        ]}
      />
      <CollectionSheet open={col} onClose={() => setCol(false)} itemId={a.id} title={a.title} />
    </Page>
  )
}
