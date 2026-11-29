'use client'
import * as React from 'react'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring, type Spring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { Surface, type SurfaceHandle } from './surface'

export type DockItem = { id: string; label: string; icon: React.ReactNode; onSelect?: () => void; active?: boolean }

export type DockProps = {
  items: DockItem[]
  'aria-label'?: string
  /** Base icon size in px. */
  size?: number
  /** How much icons grow under the pointer (1 = none). */
  magnification?: number
  className?: string
  ref?: React.Ref<HTMLElement>
}

/**
 * An app dock. Icons swell on springs as the pointer passes and the shared glass stretches around
 * them like a membrane. A toolbar with roving focus: arrow keys move between items and magnify the
 * focused one, Enter or Space selects.
 */
export function Dock({ items, 'aria-label': label = 'Dock', size = 48, magnification = 1.35, className, ref }: DockProps) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const bubbles = React.useRef<(HTMLSpanElement | null)[]>([])
  const glass = React.useRef<SurfaceHandle | null>(null)
  const springs = React.useRef<Spring[]>([])
  const [focus, setFocus] = React.useState(0)
  const pointer = React.useRef<number | null>(null)
  const kb = React.useRef<number | null>(null)

  const wake = useTicker((dt) => {
    // One spring per icon, kept across renders so a changed list does not reset the others.
    if (springs.current.length !== items.length) springs.current = items.map((_, i) => springs.current[i] ?? createSpring(1, { omega: 18, zeta: 0.62 }))
    let moving = false
    const reduce = getCapabilities().reducedMotion
    const els = refs.current
    // Targets from the pointer's distance to each icon's resting centre.
    let x0 = 0
    items.forEach((_, i) => {
      const s = springs.current[i]
      const centre = x0 + size / 2 + i * 8
      x0 += size
      let t = 1
      if (pointer.current !== null) t = 1 + (magnification - 1) * Math.exp(-((pointer.current - centre) ** 2) / (2 * (size * 1.1) ** 2))
      else if (kb.current === i) t = 1 + (magnification - 1) * 0.85
      s.target = t
      if (reduce) snapSpring(s)
      else if (stepSpring(s, dt)) moving = true
      const el = els[i]
      if (el) {
        el.style.width = `${(size * s.x).toFixed(2)}px`
        el.style.height = `${(size * s.x).toFixed(2)}px`
      }
    })
    // Only the most magnified item shows its label.
    let top = -1, best = 1.04
    springs.current.forEach((s, i) => { if (s.x > best) { best = s.x; top = i } })
    bubbles.current.forEach((b, i) => { if (b) b.style.opacity = i === top ? '1' : '0' })
    glass.current?.invalidate()
    return moving
  })

  return (
    <Surface ref={ref} glassRef={glass} material={{ base: 'frosted', tint: [1, 1, 1, 0.1], frost: 2.5, refraction: 22, bevel: 18 }} radius={Math.round(size * 0.5) + 10} className={cn('inline-flex', className)}>
      <div
        role="toolbar"
        aria-label={label}
        aria-orientation="horizontal"
        className="flex items-end gap-2 p-2.5"
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); pointer.current = e.clientX - r.left - 10; wake() }}
        onPointerLeave={() => { pointer.current = null; wake() }}
        onKeyDown={(e) => {
          const n = items.length
          let next = focus
          if (e.key === 'ArrowRight') next = (focus + 1) % n
          else if (e.key === 'ArrowLeft') next = (focus - 1 + n) % n
          else if (e.key === 'Home') next = 0
          else if (e.key === 'End') next = n - 1
          else return
          e.preventDefault()
          setFocus(next)
          kb.current = next
          refs.current[next]?.focus()
          wake()
        }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { kb.current = null; wake() } }}
      >
        {items.map((it, i) => (
          <div key={it.id} className="relative flex flex-col items-center">
            <span ref={(n) => { bubbles.current[i] = n }} aria-hidden="true" className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg bg-[rgb(31_42_51/0.82)] px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150">{it.label}</span>
            <button
              ref={(n) => { refs.current[i] = n }}
              type="button"
              tabIndex={i === focus ? 0 : -1}
              aria-label={it.label}
              aria-pressed={it.active ?? undefined}
              onClick={it.onSelect}
              onFocus={() => { setFocus(i); if (pointer.current === null) { kb.current = i; wake() } }}
              className="grid place-items-center rounded-[28%] bg-white/10 text-[var(--glass-ink)] ring-1 ring-white/55 shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_2px_6px_-3px_rgb(31_42_51/0.18)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--glass-focus)] [&_svg]:size-[46%]"
              style={{ width: size, height: size }}
            >
              {it.icon}
            </button>
            {/* The active dot sits in the bottom padding, centred under its icon, so it never adds height. */}
            <span aria-hidden="true" className={cn('absolute -bottom-[7px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-[var(--glass-ink)]/75 transition-opacity duration-200', it.active ? 'opacity-100' : 'opacity-0')} />
          </div>
        ))}
      </div>
    </Surface>
  )
}
