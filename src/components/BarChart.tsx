// Minimal accessible bar chart in SVG. Values come straight from stored training logs.
import { useState } from 'react'

export interface Bar {
  key: string
  label: string
  value: number
  detail: string
  highlight?: boolean
}

export default function BarChart({ bars, unit, height = 140, title }: { bars: Bar[]; unit: string; height?: number; title: string }) {
  const [sel, setSel] = useState<string | null>(null)
  const max = Math.max(1, ...bars.map((b) => b.value))
  // nice top value for the grid
  const step = max <= 5 ? 1 : max <= 20 ? 5 : max <= 60 ? 15 : max <= 120 ? 30 : Math.ceil(max / 4 / 10) * 10
  const top = Math.ceil(max / step) * step
  const W = 320
  const H = height
  const pad = { l: 28, r: 6, t: 10, b: 22 }
  const bw = (W - pad.l - pad.r) / bars.length
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / top)
  const picked = bars.find((b) => b.key === sel)
  const empty = bars.every((b) => b.value === 0)
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}. ${bars.map((b) => `${b.label}: ${b.value} ${unit}`).join(', ')}`}>
        {Array.from({ length: top / step + 1 }, (_, i) => i * step).map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={pad.l - 5} y={y(v) + 3} textAnchor="end" fontSize={9} fill="var(--c-muted)">
              {v}
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const x = pad.l + i * bw + bw * 0.18
          const w = bw * 0.64
          const h = Math.max(b.value > 0 ? 2 : 0, H - pad.b - y(b.value))
          return (
            <g key={b.key} onClick={() => setSel(sel === b.key ? null : b.key)} style={{ cursor: 'pointer' }}>
              <rect x={pad.l + i * bw} y={pad.t} width={bw} height={H - pad.t - pad.b} fill="transparent" />
              <rect x={x} y={H - pad.b - h} width={w} height={h} rx={3} fill={b.highlight ? 'var(--chart-bar-2)' : 'var(--chart-bar)'} opacity={sel && sel !== b.key ? 0.45 : 1} />
              <text x={x + w / 2} y={H - 7} textAnchor="middle" fontSize={9} fill={b.highlight ? 'var(--c-ink)' : 'var(--c-muted)'} fontWeight={b.highlight ? 700 : 400}>
                {b.label}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="min-h-5 text-center text-xs text-muted" aria-live="polite">
        {empty ? 'No training recorded in this period yet.' : picked ? picked.detail : 'Tap a bar for details.'}
      </p>
    </div>
  )
}
