import { AlertTriangle, Info } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { ArticleRow, DIFF_LABEL, KindIcon, List } from '../components/bits'
import { Chip, Empty, Notice, Page, ProgressBar, Section } from '../components/ui'
import { articlesIn, categoryById } from '../content'
import { completedSet } from '../lib/progress'
import { useData } from '../lib/store'
import type { Difficulty } from '../lib/types'

// Some menu entries group several categories.
const GROUPS: Record<string, { title: string; blurb: string; cats: string[] }> = {
  philosophy: { title: 'Philosophy & traditions', blurb: 'Values associated with pencak silat, and the traditions of training.', cats: ['values', 'tradition'] },
}

const NOTES: Record<string, { tone: 'info' | 'warn'; text: string }> = {
  vocabulary: { tone: 'info', text: 'Terminology and execution differ between schools and regional traditions. These pages give common general meanings.' },
  styles: { tone: 'info', text: 'Styles, regional traditions and organizations listed here do not share one lineage or technical system. Founding details are given only where reliable sources agree; uncertain points are marked.' },
  competition: { tone: 'warn', text: 'Competition rules change. These pages give general concepts and name the rule-setting organizations. Check the exact rule edition used by your event.' },
  sweep: { tone: 'warn', text: 'Sweeps and takedowns are described as concepts. Practise them only under a qualified instructor, on mats, after learning to fall safely.' },
  stances: { tone: 'info', text: 'Stance names, depth and weight distribution differ between schools. Diagrams are schematic top views.' },
  footwork: { tone: 'info', text: 'No single footwork pattern is mandatory for all silat schools.' },
  values: { tone: 'info', text: 'Schools express their values in their own ways. These pages describe common themes, not one shared philosophy.' },
}

export default function CategoryPage() {
  const { cat = '' } = useParams()
  const data = useData()
  const [diff, setDiff] = useState<Difficulty | 'all'>('all')
  const group = GROUPS[cat]
  const c = categoryById.get(cat)
  if (!group && !c)
    return (
      <Page title="Not found" back>
        <Empty title="This category does not exist." />
      </Page>
    )
  const cats = group ? group.cats : [cat]
  const title = group ? group.title : c!.title
  const blurb = group ? group.blurb : c!.blurb
  const all = cats.flatMap((x) => articlesIn(x))
  const done = completedSet(data)
  const n = all.filter((a) => done.has(a.id)).length
  const pct = all.length ? Math.round((n / all.length) * 100) : 0
  const diffs = [...new Set(all.map((a) => a.difficulty).filter(Boolean))] as Difficulty[]
  const note = NOTES[cat]
  return (
    <Page title={title} subtitle={`${all.length} pages`} back>
      <div className="mb-4 flex items-center gap-3">
        <KindIcon kind={(c ?? categoryById.get(cats[0])!).kind} cat={cats[0]} size={48} />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{blurb}</p>
          <ProgressBar pct={pct} className="mt-2" />
          <p className="mt-1 text-xs text-muted">
            {n} of {all.length} completed
          </p>
        </div>
      </div>
      {note && (
        <Notice tone={note.tone} icon={note.tone === 'warn' ? <AlertTriangle size={18} /> : <Info size={18} />} className="mb-4">
          {note.text}
        </Notice>
      )}
      {diffs.length > 1 && (
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by difficulty">
          <Chip active={diff === 'all'} onClick={() => setDiff('all')}>
            All levels
          </Chip>
          {(['beginner', 'intermediate', 'advanced'] as Difficulty[])
            .filter((d) => diffs.includes(d))
            .map((d) => (
              <Chip key={d} active={diff === d} onClick={() => setDiff(d)}>
                {DIFF_LABEL[d]}
              </Chip>
            ))}
        </div>
      )}
      {cats.map((x) => {
        const items = articlesIn(x).filter((a) => diff === 'all' || a.difficulty === diff)
        return (
          <Section key={x} title={cats.length > 1 ? categoryById.get(x)?.title : undefined}>
            {items.length ? (
              <List>
                {items.map((a) => (
                  <ArticleRow key={a.id} a={a} done={done.has(a.id)} />
                ))}
              </List>
            ) : (
              <Empty title="Nothing at this level" text="Try another difficulty filter." />
            )}
          </Section>
        )
      })}
    </Page>
  )
}
