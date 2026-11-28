'use client'
import * as React from 'react'
import { cn, clamp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring, type Spring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface } from './glass-surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type ChartDatum = { label: string; value: number }

export type LiquidChartProps = {
  data: ChartDatum[]
  /** Name of the chart, announced to screen readers. */
  label: string
  unit?: string
  max?: number
  height?: number
  color?: string
  format?: (v: number) => string
  className?: string
  ref?: React.Ref<HTMLDivElement>
}

/**
 * A bar chart of glass tubes that fill with liquid. Bars pour in when the chart scrolls into view
 * and slosh when values change. Hover or focus a bar to read its value; arrow keys move between bars.
 */
export function LiquidChart({ data, label, unit = '', max, height = 200, color = 'var(--glass-accent)', format = (v) => String(Math.round(v * 10) / 10), className, ref }: LiquidChartProps) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value)) * 1.1
  const fills = React.useRef<(HTMLSpanElement | null)[]>([])
  const springs = React.useRef<Spring[]>([])
  const [seen, setSeen] = React.useState(false)
  const [active, setActive] = React.useState<number | null>(null)
  const [focusIdx, setFocusIdx] = React.useState(0)
  const btns = React.useRef<(HTMLSpanElement | null)[]>([])
  const summaryId = React.useId()
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const delays = React.useRef<number[]>([])
  if (springs.current.length !== data.length) springs.current = data.map((_, i) => springs.current[i] ?? createSpring(0, { omega: 7, zeta: 0.5 }))

  const wake = useTicker((dt) => {
    let moving = false
    const reduce = getCapabilities().reducedMotion
    springs.current.forEach((s, i) => {
      if (delays.current[i] > 0) { delays.current[i] -= dt; moving = true; return }
      if (reduce) snapSpring(s)
      else if (stepSpring(s, dt)) moving = true
      const f = fills.current[i]
      if (f) {
        const v = clamp(s.x, 0, 1.05)
        f.style.height = `${(v * 100).toFixed(2)}%`
        // The surface tilts with the motion (slosh).
        f.style.setProperty('--slosh', `${clamp(s.v * 0.9, -6, 6).toFixed(2)}deg`)
      }
    })
    return moving
  })

  React.useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  React.useEffect(() => {
    if (!seen) return
    springs.current.forEach((s, i) => {
      if (s.target === 0 && s.x === 0) delays.current[i] = i * 0.06
      s.target = clamp(data[i].value / top, 0, 1)
    })
    wake()
  }, [seen, data, top, wake])

  const summary = `${label}. ${data.map((d) => `${d.label} ${format(d.value)}${unit ? ` ${unit}` : ''}`).join(', ')}.`
  return (
    <div ref={(n) => { wrapRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }} className={cn('grid gap-3', className)}>
      <p id={summaryId} className="sr-only">{summary}</p>
      <ul aria-label={label} aria-describedby={summaryId} className="flex items-end justify-between gap-2" style={{ height }}
        onKeyDown={(e) => {
          const n = data.length
          let next = focusIdx
          if (e.key === 'ArrowRight') next = Math.min(n - 1, focusIdx + 1)
          else if (e.key === 'ArrowLeft') next = Math.max(0, focusIdx - 1)
          else if (e.key === 'Home') next = 0
          else if (e.key === 'End') next = n - 1
          else return
          e.preventDefault()
          setFocusIdx(next)
          btns.current[next]?.focus()
        }}
      >
        {data.map((d, i) => (
          <li key={d.label} className="relative flex h-full flex-1 list-none flex-col items-center justify-end gap-2">
            <span aria-hidden="true" className={cn('pointer-events-none absolute -top-1 z-10 -translate-y-full rounded-lg bg-[rgb(31_42_51/0.85)] px-2 py-1 text-xs font-semibold tabular-nums text-white shadow-lg transition-[opacity,transform] duration-200', active === i ? 'opacity-100' : 'translate-y-[-80%] opacity-0')}>
              {format(d.value)}{unit && ` ${unit}`}
            </span>
            <GlassSurface {...slot} interactive radius="pill" material={{ base: 'frosted', tint: [1, 1, 1, 0.2], frost: 8 }} className="relative w-full max-w-11 flex-1 overflow-hidden">
              <span
                ref={(n) => { btns.current[i] = n }}
                role="img"
                tabIndex={i === focusIdx ? 0 : -1}
                aria-label={`${d.label}: ${format(d.value)}${unit ? ` ${unit}` : ''}`}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => { setActive(i); setFocusIdx(i) }}
                onBlur={() => setActive(null)}
              >
                <span className="absolute inset-[3px] overflow-hidden rounded-full">
                  <span ref={(n) => { fills.current[i] = n }} className="absolute inset-x-0 bottom-0 origin-bottom" style={{ height: 0, background: color }}>
                    <span className="absolute -top-1.5 left-[-10%] h-3 w-[120%] rounded-[50%] [transform:rotate(var(--slosh,0deg))]" style={{ background: color }} />
                    <span className="absolute inset-0 bg-[linear-gradient(90deg,rgb(255_255_255/0.28),transparent_45%,rgb(0_0_0/0.08))]" />
                  </span>
                </span>
              </span>
            </GlassSurface>
            <span aria-hidden="true" className="text-xs font-medium text-[var(--glass-ink-muted)]">{d.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
