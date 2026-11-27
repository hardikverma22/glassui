'use client'
import * as React from 'react'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'

export type SegmentOption = { value: string; label: React.ReactNode; icon?: React.ReactNode; disabled?: boolean }

export type DropletSegmentedProps = {
  options: SegmentOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Accessible name for the group. */
  'aria-label': string
  size?: 'sm' | 'md'
  className?: string
  /** Stretch to the container width with equal segments. */
  fill?: boolean
}

/**
 * Pick one of a few views. The selection is a droplet: it stretches toward the new option,
 * thins into a neck, snaps, and settles. Built on Radix Toggle Group (roving focus, arrow keys).
 */
export function DropletSegmented({ options, value, defaultValue, onValueChange, size = 'md', className, fill = false, ...aria }: DropletSegmentedProps) {
  const controlled = value !== undefined
  const [inner, setInner] = React.useState(defaultValue ?? options[0]?.value)
  const current = controlled ? value : inner

  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const itemRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const drop = React.useRef<GlassHandle | null>(null)
  const fallbackRef = React.useRef<HTMLSpanElement | null>(null)
  const st = React.useRef({
    lead: createSpring(0, { omega: 24, zeta: 0.72 }),
    trail: createSpring(0, { omega: 12, zeta: 0.62 }),
    w: createSpring(0, { omega: 20, zeta: 0.6 }),
    ready: false,
  })

  const measure = React.useCallback((instant: boolean) => {
    const el = current ? itemRefs.current.get(current) : null
    if (!el) return
    const s = st.current
    const cx = el.offsetLeft + el.offsetWidth / 2
    s.lead.target = cx
    s.trail.target = cx
    s.w.target = el.offsetWidth
    if (instant || !s.ready || getCapabilities().reducedMotion) {
      snapSpring(s.lead); snapSpring(s.trail); snapSpring(s.w)
      s.ready = true
    }
    wake()
  }, [current]) // eslint-disable-line react-hooks/exhaustive-deps

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) { snapSpring(s.lead); snapSpring(s.trail); snapSpring(s.w) }
    else {
      moving = stepSpring(s.lead, dt) || moving
      moving = stepSpring(s.trail, dt) || moving
      moving = stepSpring(s.w, dt) || moving
    }
    drop.current?.invalidate()
    const fb = fallbackRef.current
    if (fb) { fb.style.left = `${s.lead.x - s.w.x / 2}px`; fb.style.width = `${s.w.x}px` }
    return moving
  })

  const measureRef = React.useRef(measure)
  measureRef.current = measure
  React.useLayoutEffect(() => { measure(false) }, [measure])
  React.useEffect(() => {
    // Layout changes (resize, fonts) jump straight to the new place; only selection animates.
    let w = -1
    const ro = new ResizeObserver(([e]) => {
      const nw = Math.round(e.contentRect.width)
      if (nw !== w) { w = nw; measureRef.current(true) }
    })
    if (wrapRef.current) ro.observe(wrapRef.current)
    document.fonts?.ready.then(() => measureRef.current(true))
    return () => ro.disconnect()
  }, [])

  const inset = 4
  const dropShape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    if (!s.ready) return null
    const hy = h / 2 - inset
    const half = Math.max(s.w.x / 2, hy)
    const gap = Math.abs(s.lead.x - s.trail.x)
    // The trailing part shrinks as it lags, and the bridge softens away to a snap.
    const reach = Math.max(1, s.w.x * 1.4)
    const k = Math.max(0, hy * 2.4 * (1 - gap / reach))
    const shrink = Math.min(1, gap / reach)
    return {
      cx: pad + s.lead.x, cy: pad + h / 2, hx: half - shrink * 4, hy: hy - shrink * 1.5, r: hy,
      blob: { cx: pad + s.trail.x, cy: pad + h / 2, hx: Math.max(half * (1 - shrink * 0.55), hy * 0.6), hy: hy * (1 - shrink * 0.35), r: hy * (1 - shrink * 0.35), k },
    }
  }, [])

  return (
    <GlassSurface
      material="frosted"
      radius="pill"
      provideBackdrop
      className={cn('inline-flex', fill && 'flex w-full', className)}
    >
      <ToggleGroup.Root
        ref={wrapRef}
        type="single"
        value={current}
        onValueChange={(v) => { if (!v) return; if (!controlled) setInner(v); onValueChange?.(v) }}
        className={cn('relative flex w-full items-center', size === 'sm' ? 'p-1' : 'p-1')}
        {...aria}
      >
        <GlassSurface
          aria-hidden="true"
          glassRef={drop}
          shape={dropShape}
          pad={16}
          material={{ base: 'clear', tint: [1, 1, 1, 0.42], refraction: 12, bevel: 10, magnify: 1.08, chroma: 0, shadow: 0.16, shadowBlur: 10, shadowY: 3 }}
          className="pointer-events-none absolute inset-0"
          radius="pill"
        >
          <span ref={fallbackRef} className="mn-fallback mn-fallback-glass absolute rounded-full" style={{ top: inset, bottom: inset }} />
        </GlassSurface>
        {options.map((o) => (
          <ToggleGroup.Item
            key={o.value}
            value={o.value}
            disabled={o.disabled}
            ref={(n) => { if (n) itemRefs.current.set(o.value, n); else itemRefs.current.delete(o.value) }}
            className={cn(
              'relative z-10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors duration-200',
              'text-slate-2 hover:text-slate data-[state=on]:text-slate disabled:opacity-40 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--mn-focus)]',
              size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-sm',
              fill && 'flex-1',
            )}
          >
            {o.icon}
            {o.label}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </GlassSurface>
  )
}
