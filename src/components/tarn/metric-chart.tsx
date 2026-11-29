'use client'
import * as React from 'react'
import { hourLabel, type Metric, type Reading } from './lakes'

const W = 320
const H = 56

/**
 * One metric over the day: a fixed axis (so buoys compare fairly), the band that needs attention,
 * a gap where the sensor was silent, and a cursor on the hour being shown. Press and drag on it to
 * move the hour.
 */
export function MetricChart({ metric, series, hour, onScrub }: { metric: Metric; series: (Reading | null)[]; hour: number; onScrub: (h: number) => void }) {
  const [r0, r1] = metric.range
  const x = (h: number) => (h / 23) * W
  const y = (v: number) => H - ((Math.min(r1, Math.max(r0, v)) - r0) / (r1 - r0)) * H
  const values = series.map((r) => (r ? r[metric.key] : null))

  // Break the line wherever a reading is missing.
  const runs: { h: number; v: number }[][] = []
  values.forEach((v, h) => {
    if (v === null) return
    const last = runs[runs.length - 1]
    if (last && last[last.length - 1].h === h - 1) last.push({ h, v })
    else runs.push([{ h, v }])
  })
  const line = runs.map((run) => run.map((p, i) => `${i ? 'L' : 'M'}${x(p.h).toFixed(1)},${y(p.v).toFixed(1)}`).join('')).join('')
  const area = runs.map((run) => `M${x(run[0].h)},${H}` + run.map((p) => `L${x(p.h).toFixed(1)},${y(p.v).toFixed(1)}`).join('') + `L${x(run[run.length - 1].h)},${H}Z`).join('')

  const now = values[hour]
  const known = values.filter((v): v is number => v !== null)
  const summary = known.length
    ? `${metric.label} over yesterday, ${Math.min(...known).toFixed(1)} to ${Math.max(...known).toFixed(1)} ${metric.unit}. At ${hourLabel(hour)}: ${now === null ? 'no reading' : `${now.toFixed(1)} ${metric.unit}`}.`
    : `${metric.label}: no readings yesterday.`

  const svgRef = React.useRef<SVGSVGElement | null>(null)
  const scrubTo = (clientX: number) => {
    const b = svgRef.current?.getBoundingClientRect()
    if (!b) return
    onScrub(Math.round(Math.min(1, Math.max(0, (clientX - b.left) / b.width)) * 23))
  }

  return (
    <figure className="m-0">
      <svg
        ref={svgRef}
        role="img"
        aria-label={summary}
        viewBox={`0 -4 ${W} ${H + 8}`}
        preserveAspectRatio="none"
        className="block h-12 w-full cursor-ew-resize touch-none overflow-visible"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); scrubTo(e.clientX) }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) scrubTo(e.clientX) }}
      >
        {metric.watch && (
          <rect x={0} width={W} y={y(metric.watch.to)} height={Math.max(0, y(metric.watch.from) - y(metric.watch.to))} className="fill-[#e9a23b]/25" />
        )}
        {[6, 12, 18].map((h) => <line key={h} x1={x(h)} x2={x(h)} y1={0} y2={H} className="stroke-[#14232d]/[0.07]" vectorEffect="non-scaling-stroke" />)}
        <path d={area} className="fill-[#2f6f96]/10" />
        <path d={line} fill="none" className="stroke-[#2f6f96]" strokeWidth={1.75} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <line x1={x(hour)} x2={x(hour)} y1={-4} y2={H + 4} className="stroke-[#14232d]/60" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      </svg>
      {metric.watch && <figcaption className="sr-only">{metric.watch.label}</figcaption>}
    </figure>
  )
}
