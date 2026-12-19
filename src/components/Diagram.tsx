// Simple top-down diagrams for stances and footwork. Drawn in SVG so they work offline,
// scale to any screen and follow the light/dark theme.
import { ImageOff } from 'lucide-react'
import type { ReactNode } from 'react'

const A = 'var(--c-accent)'
const G = 'var(--c-gold)'
const M = 'var(--c-muted)'
const L = 'var(--c-line)'

/** A footprint seen from above, toes pointing up when rot = 0. weight 0..1 sets the fill. */
function Foot({ x, y, rot = 0, weight = 0.5, mirror = false, ghost = false }: { x: number; y: number; rot?: number; weight?: number; mirror?: boolean; ghost?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${mirror ? -1 : 1} 1)`} opacity={ghost ? 0.35 : 1}>
      <path d="M-9 14 C-12 4 -11 -10 -6 -17 C-2 -22 5 -21 8 -15 C11 -8 10 4 8 14 C6 21 -7 21 -9 14 Z" fill={A} fillOpacity={0.15 + weight * 0.75} stroke={A} strokeWidth={1.6} />
      {[-6, -2, 2, 6].map((tx, i) => (
        <circle key={i} cx={tx} cy={-24 + Math.abs(tx) * 0.35} r={2.1 - i * 0.15} fill={A} fillOpacity={0.15 + weight * 0.75} />
      ))}
    </g>
  )
}

function Arrow({ d, color = G, w = 3, head = true }: { d: string; color?: string; w?: number; head?: boolean }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" markerEnd={head ? `url(#ah-${color === G ? 'g' : 'a'})` : undefined} />
}

function Facing() {
  return (
    <g>
      <path d="M220 48 L220 18" stroke={M} strokeWidth={1.5} markerEnd="url(#ah-m)" />
      <text x={220} y={62} textAnchor="middle" fontSize={9} fill={M}>
        facing
      </text>
    </g>
  )
}

function Label({ x, y, children, anchor = 'middle' }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={10} fill={M}>
      {children}
    </text>
  )
}

function Defs() {
  return (
    <defs>
      {[
        ['g', G],
        ['a', A],
        ['m', M],
      ].map(([id, c]) => (
        <marker key={id} id={`ah-${id}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={c} />
        </marker>
      ))}
    </defs>
  )
}

function Ground() {
  return (
    <g stroke={L} strokeWidth={1}>
      {[40, 80, 120, 160].map((y) => (
        <line key={y} x1={10} x2={200} y1={y} y2={y} strokeDasharray="2 5" />
      ))}
    </g>
  )
}

const LEGEND = (
  <g>
    <rect x={10} y={184} width={10} height={8} rx={2} fill={A} fillOpacity={0.85} />
    <Label x={24} y={191} anchor="start">
      more weight
    </Label>
    <rect x={92} y={184} width={10} height={8} rx={2} fill={A} fillOpacity={0.25} />
    <Label x={106} y={191} anchor="start">
      less weight
    </Label>
  </g>
)

const DIAGRAM: Record<string, { caption: string; body: ReactNode }> = {
  'stance-depan': {
    caption: 'Front foot forward and bent, rear leg long behind. Feet about hip-width apart sideways.',
    body: (
      <>
        <Ground />
        <Foot x={85} y={60} weight={0.9} />
        <Foot x={125} y={145} rot={20} weight={0.35} mirror />
        <Label x={50} y={64}>front</Label>
        <Label x={165} y={150}>rear</Label>
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'stance-belakang': {
    caption: 'Weight sits on the bent rear leg; the front foot is light and ready to move.',
    body: (
      <>
        <Ground />
        <Foot x={90} y={60} weight={0.25} />
        <Foot x={125} y={140} rot={45} weight={0.9} mirror />
        <Label x={55} y={64}>front</Label>
        <Label x={170} y={146}>rear</Label>
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'stance-tengah': {
    caption: 'Feet wide and level, knees bent outward over the toes, weight shared evenly.',
    body: (
      <>
        <Ground />
        <Foot x={55} y={100} rot={-8} weight={0.6} />
        <Foot x={155} y={100} rot={8} weight={0.6} mirror />
        <Arrow d="M75 132 L135 132" color={M} w={1.2} head={false} />
        <Label x={105} y={148}>wider than shoulders</Label>
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'stance-samping': {
    caption: 'Feet wide on a sideways line. One knee bent with the weight, the other leg extended.',
    body: (
      <>
        <Ground />
        <Foot x={55} y={100} rot={-10} weight={0.9} />
        <Foot x={165} y={100} rot={0} weight={0.25} mirror />
        <Label x={55} y={140}>bent leg</Label>
        <Label x={165} y={140}>extended leg</Label>
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'stance-silang': {
    caption: 'Legs cross. Usually held briefly during turns and transitions.',
    body: (
      <>
        <Ground />
        <Foot x={115} y={80} rot={-35} weight={0.8} />
        <Foot x={95} y={130} rot={15} weight={0.35} mirror />
        <Arrow d="M150 150 C175 120 175 80 150 55" color={M} w={1.4} />
        <Label x={178} y={110} anchor="start">turn</Label>
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'stance-tegak': {
    caption: 'Feet together or close, standing tall and relaxed.',
    body: (
      <>
        <Ground />
        <Foot x={95} y={100} weight={0.6} />
        <Foot x={120} y={100} weight={0.6} mirror />
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'stance-pasang': {
    caption: 'A stance (here a front stance) plus a guard position of the arms. Arm positions vary by school.',
    body: (
      <>
        <Ground />
        <Foot x={85} y={60} weight={0.75} />
        <Foot x={125} y={145} rot={20} weight={0.45} mirror />
        <circle cx={105} cy={102} r={22} fill="none" stroke={G} strokeWidth={2} strokeDasharray="4 4" />
        <Label x={105} y={106}>guard</Label>
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'step-forward': {
    caption: 'Rear foot passes forward (full step), or front foot slides and rear follows.',
    body: (
      <>
        <Ground />
        <Foot x={85} y={110} weight={0.6} ghost />
        <Foot x={125} y={170} rot={20} weight={0.4} mirror ghost />
        <Foot x={125} y={50} weight={0.8} mirror />
        <Arrow d="M125 150 C135 120 135 90 125 72" />
        <Facing />
      </>
    ),
  },
  'step-backward': {
    caption: 'Step back into a back stance; check the space behind you first.',
    body: (
      <>
        <Ground />
        <Foot x={90} y={60} weight={0.5} ghost />
        <Foot x={125} y={110} weight={0.5} mirror ghost />
        <Foot x={85} y={165} rot={30} weight={0.85} />
        <Arrow d="M90 80 C80 110 78 135 84 148" />
        <Facing />
      </>
    ),
  },
  'step-side': {
    caption: 'The foot nearest the direction of travel moves first; the other follows.',
    body: (
      <>
        <Ground />
        <Foot x={90} y={100} weight={0.5} ghost />
        <Foot x={130} y={100} weight={0.5} mirror ghost />
        <Arrow d="M70 100 L25 100" />
        <Arrow d="M150 100 L195 100" />
        <Label x={40} y={88}>left</Label>
        <Label x={180} y={88}>right</Label>
        <Facing />
      </>
    ),
  },
  'step-diagonal': {
    caption: 'Diagonal steps change the angle and the distance at the same time.',
    body: (
      <>
        <Ground />
        <circle cx={110} cy={100} r={10} fill={A} fillOpacity={0.6} />
        <Arrow d="M100 90 L55 45" />
        <Arrow d="M120 90 L165 45" />
        <Arrow d="M100 110 L55 155" />
        <Arrow d="M120 110 L165 155" />
        <Label x={110} y={130}>you</Label>
        <Facing />
      </>
    ),
  },
  'step-circular': {
    caption: 'Pivot on the balls of the feet and let the knees turn with them.',
    body: (
      <>
        <Ground />
        <circle cx={110} cy={100} r={55} fill="none" stroke={L} strokeWidth={1.5} />
        <circle cx={110} cy={100} r={10} fill={A} fillOpacity={0.6} />
        <Arrow d="M110 45 A55 55 0 0 1 165 100" />
        <Arrow d="M110 155 A55 55 0 0 1 55 100" />
        <Label x={110} y={125}>pivot</Label>
        <Facing />
      </>
    ),
  },
  'step-transition': {
    caption: 'Front stance → back stance: shift the weight back without standing up.',
    body: (
      <>
        <Ground />
        <g transform="translate(-30 0) scale(0.75)">
          <Foot x={85} y={80} weight={0.9} />
          <Foot x={125} y={165} rot={20} weight={0.3} mirror />
        </g>
        <g transform="translate(95 0) scale(0.75)">
          <Foot x={85} y={80} weight={0.25} />
          <Foot x={125} y={165} rot={40} weight={0.9} mirror />
        </g>
        <Arrow d="M98 100 L150 100" />
        <Label x={45} y={160}>front stance</Label>
        <Label x={170} y={160}>back stance</Label>
        <Facing />
        {LEGEND}
      </>
    ),
  },
  'step-patterns': {
    caption: 'Examples of floor patterns: line, triangle, square. Each school uses its own.',
    body: (
      <>
        <g stroke={A} strokeWidth={2.5} fill="none" strokeLinejoin="round">
          <line x1={30} y1={140} x2={30} y2={60} />
          <path d="M70 140 L105 60 L140 140 Z" />
          <rect x={160} y={70} width={60} height={60} />
        </g>
        {[
          [30, 140],
          [30, 60],
          [70, 140],
          [105, 60],
          [140, 140],
          [160, 70],
          [220, 70],
          [160, 130],
          [220, 130],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5} fill={G} />
        ))}
        <Label x={30} y={165}>line</Label>
        <Label x={105} y={165}>triangle</Label>
        <Label x={190} y={165}>square</Label>
      </>
    ),
  },
  distance: {
    caption: 'Ranges are often described as close, middle (hands reach) and long (legs reach). Exact use differs by school.',
    body: (
      <>
        {[
          [45, 85, 'close'],
          [100, 140, 'middle · hands reach'],
          [155, 200, 'long · legs reach'],
        ].map(([y, x, l]) => (
          <g key={l as string}>
            <circle cx={35} cy={y as number} r={11} fill={A} fillOpacity={0.75} />
            <circle cx={x as number} cy={y as number} r={11} fill="none" stroke={A} strokeWidth={2} />
            <path d={`M48 ${y} L${(x as number) - 14} ${y}`} stroke={G} strokeWidth={2} strokeDasharray="4 4" markerEnd="url(#ah-g)" markerStart="url(#ah-g)" />
            <Label x={50} y={(y as number) - 17} anchor="start">
              {l}
            </Label>
          </g>
        ))}
        <Label x={35} y={194}>you</Label>
      </>
    ),
  },
}

export default function Diagram({ id, title }: { id?: string; title: string }) {
  const d = id ? DIAGRAM[id] : undefined
  if (!d)
    return (
      <figure className="flex items-center gap-3 rounded-2xl border border-dashed border-line px-4 py-5 text-sm text-muted">
        <ImageOff size={20} aria-hidden />
        <figcaption>No illustration for this page yet. The text describes the movement; ask your teacher to demonstrate it.</figcaption>
      </figure>
    )
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
      <svg viewBox="0 0 240 200" role="img" aria-label={`Diagram: ${title}. ${d.caption}`} className="mx-auto block w-full max-w-sm">
        <Defs />
        {d.body}
      </svg>
      <figcaption className="border-t border-line bg-surface-2 px-4 py-2.5 text-xs leading-relaxed text-muted">
        <span className="font-semibold text-ink">Diagram (top view, schematic). </span>
        {d.caption}
      </figcaption>
    </figure>
  )
}
