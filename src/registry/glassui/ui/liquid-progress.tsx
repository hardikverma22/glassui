'use client'
import * as React from 'react'
import { cn, clamp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface } from './glass-surface'

type Common = {
  /** 0 to max. `null` = indeterminate. */
  value: number | null
  max?: number
  'aria-label'?: string
  'aria-labelledby'?: string
  /** Text for screen readers, e.g. "12 minutes left". */
  valueText?: string
  color?: string
  className?: string
  ref?: React.Ref<HTMLElement>
}

/** Liquid climbs a glass tube; it sloshes when the value jumps. role="progressbar". */
export function LiquidProgress({ value, max = 100, valueText, color = 'var(--glass-accent)', className, ref, ...aria }: Common) {
  const pathRef = React.useRef<SVGPathElement | null>(null)
  const boxRef = React.useRef<HTMLDivElement | null>(null)
  const sheenRef = React.useRef<SVGPathElement | null>(null)
  const sheen = React.useId().replace(/:/g, '')
  const frac = value === null ? 0.35 : clamp(value / max, 0, 1)
  const st = React.useRef({ p: createSpring(frac, { omega: 7, zeta: 0.55 }), slosh: createSpring(0, { omega: 10, zeta: 0.22 }), last: frac, t: 0 })

  const wake = useTicker((dt) => {
    const s = st.current
    const box = boxRef.current
    const path = pathRef.current
    if (!box || !path) return false
    const reduce = getCapabilities().reducedMotion
    let moving = false
    if (reduce) { snapSpring(s.p); snapSpring(s.slosh, 0) }
    else {
      moving = stepSpring(s.p, dt) || moving
      const v = dt ? (s.p.x - s.last) / dt : 0
      s.slosh.target = clamp(v * 3, -1, 1)
      moving = stepSpring(s.slosh, dt) || moving
    }
    s.last = s.p.x
    s.t += dt
    const indeterminate = value === null && !reduce
    const w = box.clientWidth
    const h = box.clientHeight
    const inset = 3
    const ih = h - inset * 2
    let x0 = inset
    // The spring may overshoot; the liquid never leaves the tube.
    let x = inset + clamp(s.p.x, 0, 1) * (w - inset * 2)
    if (indeterminate) { const k = (s.t * 0.6) % 1.6 - 0.3; x0 = inset + Math.max(0, k) * (w - inset * 2); x = Math.min(w - inset, x0 + 0.35 * (w - inset * 2)) }
    const m = clamp(s.slosh.x * 10 + Math.sin(s.t * 3) * (Math.abs(s.slosh.x) * 3), -8, Math.max(0, w - inset - x))
    const r = ih / 2
    if (x - x0 < 2) { path.setAttribute('d', ''); sheenRef.current?.setAttribute('d', ''); return moving || indeterminate }
    const d = `M${x0 + r} ${inset} H${x - 4} Q${x + m} ${inset + ih / 2} ${x - 4} ${inset + ih} H${x0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${inset} Z`
    path.setAttribute('d', d)
    sheenRef.current?.setAttribute('d', d)
    return moving || indeterminate
  })

  React.useEffect(() => { st.current.p.target = frac; wake() }, [frac, value, wake])

  return (
    <GlassSurface
      ref={ref}
      material="frosted"
      radius="pill"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value === null ? undefined : value}
      aria-valuetext={valueText}
      className={cn('h-3.5 w-full', className)}
      {...aria}
    >
      <div ref={boxRef} className="absolute inset-0">
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
          <defs><linearGradient id={sheen} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.4" /><stop offset="0.55" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
          <path ref={pathRef} fill={color} />
          <path ref={sheenRef} fill={`url(#${sheen})`} />
        </svg>
      </div>
    </GlassSurface>
  )
}

export type LiquidRingProps = Common & { size?: number; thickness?: number; children?: React.ReactNode }

/** A ring that fills like liquid with a soft overshoot. Put a label in the middle. role="progressbar". */
export function LiquidRing({ value, max = 100, valueText, color = 'var(--glass-accent)', size = 220, thickness = 8, className, children, ref, ...aria }: LiquidRingProps) {
  const arcRef = React.useRef<SVGCircleElement | null>(null)
  const frac = value === null ? 0.25 : clamp(value / max, 0, 1)
  const st = React.useRef({ p: createSpring(frac, { omega: 8, zeta: 0.48 }) })
  const R = size / 2 - thickness / 2 - 10
  const C = 2 * Math.PI * R

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) snapSpring(s.p)
    else moving = stepSpring(s.p, dt)
    const a = arcRef.current
    if (a) a.style.strokeDashoffset = String(C * (1 - clamp(s.p.x, 0, 1.02)))
    return moving
  })
  React.useEffect(() => { st.current.p.target = frac; wake() }, [frac, wake])

  return (
    <GlassSurface
      ref={ref}
      material="frosted"
      radius="pill"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value === null ? undefined : value}
      aria-valuetext={valueText}
      className={cn('grid place-items-center rounded-full', className)}
      style={{ width: size, height: size }}
      {...aria}
    >
      <svg aria-hidden="true" width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke="rgb(31 42 51 / 0.1)" strokeWidth={thickness} />
        <circle ref={arcRef} cx={size / 2} cy={size / 2} r={R} fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />
      </svg>
      <div className="relative text-center">{children}</div>
    </GlassSurface>
  )
}
