'use client'
import * as React from 'react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { Surface } from './surface'

export type PageControlProps = {
  /** Number of pages. Best up to about ten. */
  count: number
  value?: number
  defaultValue?: number
  onValueChange?: (page: number) => void
  /**
   * The page position while a carousel is being swiped, e.g. 1.4. When given, the indicator
   * follows it exactly (no spring), so it tracks the finger.
   */
  progress?: number
  /** Accessible name, e.g. "Photos". */
  'aria-label': string
  /** Sit on a small glass capsule (for use over images). Default true. */
  glass?: boolean
  className?: string
}

const DOT = 7
const PITCH = 20 // dot plus gap: leaves clear room either side of the pill
const PILL = 18
const OFF = (PILL - DOT) / 2 // room at the ends, so the pill never pokes past the first or last dot

/**
 * Page dots where the current one is a pill that moves like a droplet: its leading edge reaches
 * for the next page first and the trailing edge follows, so it stretches and then gathers. With
 * `progress` it tracks a swipe exactly. Press and drag across the dots to scrub through pages.
 */
export function PageControl({ count, value: valueProp, defaultValue = 0, onValueChange, progress, 'aria-label': ariaLabel, glass = true, className }: PageControlProps) {
  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(defaultValue)
  const value = clamp(controlled ? valueProp! : inner, 0, Math.max(0, count - 1))
  const set = (i: number) => {
    const v = clamp(Math.round(i), 0, count - 1)
    if (v === value) return
    if (!controlled) setInner(v)
    onValueChange?.(v)
  }

  const pillRef = React.useRef<HTMLSpanElement | null>(null)
  const dotRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const center = (i: number) => OFF + DOT / 2 + i * PITCH
  // The two edges of the pill, as page positions. Moving forward, the right edge leads.
  const st = React.useRef({ lead: createSpring(value, { omega: 24, zeta: 0.82 }), trail: createSpring(value, { omega: 15, zeta: 0.86 }), dir: 1, ready: false, lastP: NaN, vel: 0 })
  const progRef = React.useRef(progress)
  React.useLayoutEffect(() => { progRef.current = progress })

  const draw = () => {
    const s = st.current
    let a: number, b: number
    const p = progRef.current
    if (p !== undefined) {
      // Tracking a swipe: the pill sits exactly at the swipe position and trails a tail whose
      // length follows the swipe's speed, easing back to a dot as it slows. One continuous drop,
      // however many pages it crosses (no stretch-and-gather per page).
      const pos = clamp(p, 0, count - 1)
      const tail = clamp(Math.abs(s.vel) * 0.06, 0, 1.2) * Math.sign(s.vel)
      a = pos
      b = clamp(pos - tail, 0, count - 1)
    } else {
      const fwd = s.dir >= 0
      a = fwd ? s.trail.x : s.lead.x
      b = fwd ? s.lead.x : s.trail.x
    }
    const lo = Math.min(a, b), hi = Math.max(a, b)
    const left = center(lo) - PILL / 2
    const width = center(hi) - center(lo) + PILL
    const el = pillRef.current
    if (el) { el.style.transform = `translateX(${left}px)`; el.style.width = `${width}px` }
    // Dots under the pill step back so it reads as one shape.
    dotRefs.current.forEach((d, i) => { if (d) d.style.opacity = center(i) >= left - 1 && center(i) <= left + width + 1 ? '0' : '' })
  }

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    const p = progRef.current
    if (p !== undefined) {
      // Smoothed swipe speed, in pages per second.
      const inst = Number.isNaN(s.lastP) || dt <= 0 ? 0 : (p - s.lastP) / dt
      s.lastP = p
      s.vel = getCapabilities().reducedMotion ? 0 : lerp(s.vel, inst, 1 - Math.exp(-dt * 14))
      if (Math.abs(s.vel) > 0.02) moving = true
      else s.vel = 0
      snapSpring(s.lead); snapSpring(s.trail)
    } else if (getCapabilities().reducedMotion) { snapSpring(s.lead); snapSpring(s.trail) }
    else { if (stepSpring(s.lead, dt)) moving = true; if (stepSpring(s.trail, dt)) moving = true }
    draw()
    return moving
  })

  React.useLayoutEffect(() => {
    const s = st.current
    if (!s.ready) { s.lead.x = s.trail.x = s.lead.target = s.trail.target = value; s.ready = true }
    else {
      const dir = value > s.lead.target ? 1 : value < s.lead.target ? -1 : s.dir
      // Reversing mid-flight: the fast spring must now drive the other edge. Swap the two states
      // (position and velocity) so the pill carries on from where it is, without a jump.
      if (dir !== s.dir) {
        const { x, v } = s.lead
        s.lead.x = s.trail.x; s.lead.v = s.trail.v
        s.trail.x = x; s.trail.v = v
        s.dir = dir
      }
      s.lead.target = value; s.trail.target = value
    }
    wake()
  }, [value, wake])
  React.useLayoutEffect(() => { if (progress !== undefined) { st.current.lead.target = st.current.trail.target = Math.round(progress); wake() } }, [progress, wake])

  // Press and drag across the dots to scrub.
  const track = React.useRef<HTMLDivElement | null>(null)
  const scrubbing = React.useRef(false)
  const pageAt = (x: number) => { const r = track.current!.getBoundingClientRect(); return clamp(Math.round((x - r.left - OFF - DOT / 2) / PITCH), 0, count - 1) }

  const btns = React.useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key
    let n = value
    if (k === 'ArrowRight' || k === 'ArrowDown') n = value + 1
    else if (k === 'ArrowLeft' || k === 'ArrowUp') n = value - 1
    else if (k === 'Home') n = 0
    else if (k === 'End') n = count - 1
    else return
    e.preventDefault()
    n = clamp(n, 0, count - 1)
    set(n)
    btns.current[n]?.focus()
  }

  const inner_ = (
    <div
      ref={track}
      role="group"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => { if (e.button !== 0) return; scrubbing.current = true; e.currentTarget.setPointerCapture(e.pointerId); set(pageAt(e.clientX)) }}
      onPointerMove={(e) => { if (scrubbing.current) set(pageAt(e.clientX)) }}
      onPointerUp={() => { scrubbing.current = false }}
      onPointerCancel={() => { scrubbing.current = false }}
      className="relative flex h-6 touch-none items-center"
      style={{ width: center(count - 1) + DOT / 2 + OFF }}
    >
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          ref={(n) => { btns.current[i] = n }}
          type="button"
          tabIndex={i === value ? 0 : -1}
          aria-label={`Page ${i + 1} of ${count}`}
          aria-current={i === value ? 'page' : undefined}
          onClick={(e) => { if (e.detail === 0) set(i) }}
          className="absolute top-0 grid h-6 place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)]"
          style={{ left: center(i) - PITCH / 2, width: PITCH }}
        >
          <span ref={(n) => { dotRefs.current[i] = n }} className="block rounded-full bg-[var(--glass-ink,#1f2a33)] opacity-30 transition-opacity duration-150" style={{ width: DOT, height: DOT }} />
        </button>
      ))}
      <span ref={pillRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 -mt-[3.5px] rounded-full bg-[var(--glass-ink,#1f2a33)]" style={{ height: DOT, width: PILL }} />
    </div>
  )

  if (!glass) return <div className={cn('inline-flex', className)}>{inner_}</div>
  return (
    <Surface material="frosted" radius="pill" fallback="box" className={cn('inline-flex px-3 py-1', className)}>
      {inner_}
    </Surface>
  )
}
