'use client'
import * as React from 'react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { Surface } from './surface'
import { NumberRoll } from './number-roll'

export type GaugeSegment = { /** Upper end of this band, in value units. */ to: number; color: string; /** Name read to screen readers, e.g. "High". */ label?: string }

export type GaugeProps = {
  value: number
  min?: number
  max?: number
  /** Accessible name and the caption under the value, e.g. "Air quality". */
  label: string
  /** Shown after the value, e.g. "%". */
  unit?: React.ReactNode
  /** Number formatting for the value. */
  format?: Intl.NumberFormatOptions
  /** What screen readers hear, e.g. `(v) => `${v} percent, good``. */
  formatValue?: (value: number) => string
  /** Gradient along the arc, start to end. Default the accent colour, lighter at the start. */
  colors?: string[]
  /** Colour bands instead of a gradient, e.g. good / fair / poor. */
  segments?: GaugeSegment[]
  /** Labels for the two ends. Default the min and max values. */
  minLabel?: React.ReactNode
  maxLabel?: React.ReactNode
  /** Width and height, px. Default 200. */
  size?: number
  className?: string
}

const SWEEP = 270
const START = 135 // degrees, measured clockwise from 3 o'clock
const STROKE = 12

/**
 * A circular gauge. A 270° arc fills to the value with a gradient (or colour bands), a small glass
 * bead rides the end of the fill, and the value rolls in the middle. Changes travel on a calm,
 * nearly critically damped spring, so the bead settles without swinging.
 */
export function Gauge({ value, min = 0, max = 100, label, unit, format, formatValue, colors, segments, minLabel, maxLabel, size = 200, className }: GaugeProps) {
  const id = React.useId().replace(/:/g, '')
  const frac = clamp((value - min) / (max - min || 1), 0, 1)
  const r = size / 2 - STROKE / 2 - 6
  const c = size / 2
  const len = (2 * Math.PI * r * SWEEP) / 360
  const point = (f: number) => {
    const a = ((START + SWEEP * f) * Math.PI) / 180
    // Rounded, so the server and the browser write identical numbers (no hydration mismatch).
    return { x: Math.round((c + r * Math.cos(a)) * 100) / 100, y: Math.round((c + r * Math.sin(a)) * 100) / 100 }
  }
  const s0 = point(0), s1 = point(1)
  const arc = `M ${s0.x} ${s0.y} A ${r} ${r} 0 1 1 ${s1.x} ${s1.y}`

  // React writes only the first position; after that the spring owns it. (Writing the current
  // value on every render would flash the bead and the fill at the destination for one frame.)
  const [initial] = React.useState(frac)
  const fillRef = React.useRef<SVGPathElement | null>(null)
  const beadRef = React.useRef<HTMLElement | null>(null)
  const st = React.useRef({ f: createSpring(frac, { omega: 9, zeta: 0.92 }), ready: false })
  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) snapSpring(s.f)
    else moving = stepSpring(s.f, dt)
    const f = clamp(s.f.x, 0, 1)
    if (fillRef.current) fillRef.current.style.strokeDashoffset = String(len * (1 - f))
    const p = point(f)
    if (beadRef.current) beadRef.current.style.transform = `translate(${p.x - 11}px, ${p.y - 11}px)`
    return moving
  })
  React.useLayoutEffect(() => {
    const s = st.current
    s.f.target = frac
    if (!s.ready) { snapSpring(s.f); s.ready = true }
    wake()
  }, [frac, wake])

  const stops = colors ?? ['color-mix(in srgb, var(--glass-accent, #2f6f96) 45%, white)', 'var(--glass-accent, #2f6f96)']
  const band = segments?.find((sg) => value <= sg.to) ?? segments?.[segments.length - 1]
  const text = formatValue ? formatValue(value) : `${new Intl.NumberFormat('en-US', format).format(value)}${typeof unit === 'string' ? ` ${unit}` : ''}${band?.label ? `, ${band.label}` : ''}`
  const bandRange = (i: number): [number, number] => {
    const sg = segments!
    const a0 = i === 0 ? 0 : clamp((sg[i - 1].to - min) / (max - min || 1), 0, 1)
    return [a0, clamp((sg[i].to - min) / (max - min || 1), 0, 1)]
  }
  const fmt = (v: number) => new Intl.NumberFormat('en-US', format).format(v)

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={text}
      className={cn('relative inline-block select-none', className)}
      style={{ width: size, height: Math.ceil(s0.y + 28) }}
    >
      <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute left-0 top-0 overflow-visible">
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="1" x2="1" y2="1">
            {stops.map((col, i) => <stop key={i} offset={i / Math.max(1, stops.length - 1)} stopColor={col} />)}
          </linearGradient>
          {/* One path, drawn up to the value, reveals the fill beneath: the gradient or the bands. */}
          <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={size} height={size}>
            <path ref={fillRef} d={arc} fill="none" stroke="#fff" strokeWidth={STROKE} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - initial)} />
          </mask>
        </defs>
        {/* Track: faint bands, or a faint ring. */}
        {segments ? (
          segments.map((sg, i) => {
            const [a0, b0] = bandRange(i)
            return <path key={i} d={arc} fill="none" stroke={sg.color} strokeOpacity="0.2" strokeWidth={STROKE} strokeDasharray={`0 ${len * a0} ${len * (b0 - a0)} ${len}`} />
          })
        ) : (
          <path d={arc} fill="none" stroke="var(--glass-ink, #1f2a33)" strokeOpacity="0.1" strokeWidth={STROKE} strokeLinecap="round" />
        )}
        <g mask={`url(#m${id})`}>
          {segments ? (
            segments.map((sg, i) => {
              const [a0, b0] = bandRange(i)
              // Bands overlap a hair so no seam shows between them.
              return <path key={i} d={arc} fill="none" stroke={sg.color} strokeWidth={STROKE + 2} strokeDasharray={`0 ${Math.max(0, len * a0 - 0.5)} ${len * (b0 - a0) + 1} ${len}`} />
            })
          ) : (
            <path d={arc} fill="none" stroke={`url(#g${id})`} strokeWidth={STROKE + 2} />
          )}
        </g>
      </svg>

      <Surface
        ref={(n: HTMLElement | null) => { beadRef.current = n }}
        aria-hidden="true"
        radius="pill"
        fallback="box"
        pad={16}
        material={{ base: 'clear', tint: [1, 1, 1, 0.55], refraction: 10, bevel: 8, rim: 0.95, specular: 0.8, shadow: 0.22, shadowBlur: 8, shadowY: 3 }}
        className="pointer-events-none absolute left-0 top-0 rounded-full"
        style={{ width: 22, height: 22, transform: `translate(${point(initial).x - 11}px, ${point(initial).y - 11}px)` }}
      />

      <div className="pointer-events-none absolute inset-x-0 grid justify-items-center text-center" style={{ top: size * 0.3 }}>
        <span className="font-[family-name:var(--glass-font-display)] font-semibold leading-none tracking-[-0.03em] text-[var(--glass-ink,#1f2a33)]" style={{ fontSize: size * 0.22 }}>
          <NumberRoll value={value} format={format} locale="en-US" aria-hidden="true" />
          {unit != null && <span className="ml-0.5 font-medium text-[var(--glass-ink-muted)]" style={{ fontSize: size * 0.1 }}>{unit}</span>}
        </span>
        <span className="mt-1.5 text-[13px] font-medium text-[var(--glass-ink-muted)]">{band?.label ? `${label} · ${band.label}` : label}</span>
      </div>
      <span aria-hidden="true" className="absolute text-xs font-medium tabular-nums text-[var(--glass-ink-muted)]" style={{ left: lerp(s0.x, c, 0.08) - 14, top: s0.y + 10, width: 28, textAlign: 'center' }}>{minLabel ?? fmt(min)}</span>
      <span aria-hidden="true" className="absolute text-xs font-medium tabular-nums text-[var(--glass-ink-muted)]" style={{ left: lerp(s1.x, c, 0.08) - 14, top: s1.y + 10, width: 28, textAlign: 'center' }}>{maxLabel ?? fmt(max)}</span>
    </div>
  )
}
