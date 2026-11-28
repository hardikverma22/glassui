'use client'
import * as React from 'react'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { cn, lerp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'
import type { Material } from '../lib/glass/materials'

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
  disabled?: boolean
  ref?: React.Ref<HTMLElement>
}

/**
 * Pick one of a few views. At rest the selection is a solid pill. Press and it turns into a clear,
 * larger droplet that magnifies the labels it passes, stretches toward the new option, thins into
 * a neck, snaps, and settles back to solid. Built on Radix Toggle Group (roving focus, arrows).
 */
export function DropletSegmented({ options, value, defaultValue, onValueChange, size = 'md', className, fill = false, disabled, ref, ...aria }: DropletSegmentedProps) {
  const controlled = value !== undefined
  const [inner, setInner] = React.useState(defaultValue ?? options[0]?.value)
  const current = controlled ? value : inner

  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const itemRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const labelRefs = React.useRef(new Map<string, HTMLSpanElement>())
  const drop = React.useRef<GlassHandle | null>(null)
  const fallbackRef = React.useRef<HTMLSpanElement | null>(null)
  const st = React.useRef({
    lead: createSpring(0, { omega: 20, zeta: 0.74 }),
    trail: createSpring(0, { omega: 16, zeta: 0.72 }),
    w: createSpring(0, { omega: 18, zeta: 0.62 }),
    // 0 = solid pill at rest, 1 = clear magnifying droplet.
    lens: createSpring(0, { omega: 16, zeta: 0.55 }),
    down: false,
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
    const reduce = getCapabilities().reducedMotion
    const travelling = Math.abs(s.lead.x - s.lead.target) > 0.6 || Math.abs(s.trail.x - s.trail.target) > 0.6
    // Stay a lens while held or travelling; turn solid once it has arrived and been let go.
    s.lens.target = s.down || travelling ? 1 : 0
    for (const sp of [s.lead, s.trail, s.w, s.lens]) {
      if (reduce) snapSpring(sp)
      else if (stepSpring(sp, dt)) moving = true
    }
    // Labels under the droplet are magnified, as if seen through it.
    const lens = Math.max(0, Math.min(1, s.lens.x))
    for (const [v, span] of labelRefs.current) {
      const btn = itemRefs.current.get(v)
      if (!btn) continue
      const c = btn.offsetLeft + btn.offsetWidth / 2
      const near = Math.max(0, 1 - Math.abs(c - s.lead.x) / Math.max(s.w.x * 0.75, 1))
      span.style.transform = lens > 0.01 && near > 0 ? `scale(${(1 + 0.08 * lens * near).toFixed(4)})` : ''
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
    const up = () => { if (st.current.down) { st.current.down = false; wake() } }
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { ro.disconnect(); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const inset = 4
  const dropShape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    if (!s.ready) return null
    const lens = s.lens.x
    const hyRest = h / 2 - inset
    // The lens rises just past the track: enough to read as a lens, not a balloon.
    const hy = hyRest + lens * 3.5
    const half = Math.max(s.w.x / 2, hyRest) + lens * 3
    const gap = Math.abs(s.lead.x - s.trail.x)
    const reach = Math.max(1, s.w.x * 1.3)
    const k = Math.max(0, hy * 1.6 * (1 - gap / reach))
    const shrink = Math.min(1, gap / reach) * 0.6
    return {
      cx: pad + s.lead.x, cy: pad + h / 2, hx: half - shrink * 3, hy: hy - shrink * 1.2, r: hy,
      press: lens * 0.4,
      blob: gap > 0.5 ? { cx: pad + s.trail.x, cy: pad + h / 2, hx: Math.max(half * (1 - shrink * 0.5), hy * 0.55), hy: hy * (1 - shrink * 0.35), r: hy * (1 - shrink * 0.35), k } : null,
    }
  }, [])

  const live = React.useCallback((): Partial<Material> => {
    const l = Math.max(0, Math.min(1, st.current.lens.x))
    return {
      tint: [1, 1, 1, lerp(0.97, 0.03, l)],
      refraction: lerp(3, 14, l),
      bevel: lerp(6, 11, l),
      magnify: lerp(1, 1.12, l),
      specular: lerp(0.25, 0.75, l),
      rim: lerp(0.45, 0.95, l),
      shadow: lerp(0.14, 0.24, l),
      shadowBlur: lerp(6, 14, l),
      shadowY: lerp(2, 5, l),
    }
  }, [])

  return (
    <GlassSurface ref={ref} material="frosted" radius="pill" provideBackdrop adaptive className={cn('inline-flex', fill && 'flex w-full', className)}>
      <ToggleGroup.Root
        ref={wrapRef}
        type="single"
        disabled={disabled}
        value={current}
        onValueChange={(v) => { if (!v) return; if (!controlled) setInner(v); onValueChange?.(v) }}
        onPointerDown={(e) => { if (e.button === 0) { st.current.down = true; wake() } }}
        className="relative flex w-full items-center p-1"
        {...aria}
      >
        <GlassSurface
          aria-hidden="true"
          glassRef={drop}
          shape={dropShape}
          liveMaterial={live}
          pad={22}
          material={{ base: 'clear', chroma: 0 }}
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
              'relative z-10 inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium transition-colors duration-200',
              'text-[var(--mn-ink-muted)] hover:text-[var(--mn-ink)] data-[state=on]:text-[var(--mn-ink)] disabled:opacity-40 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--mn-focus)]',
              size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-sm',
              fill && 'flex-1',
            )}
          >
            <span ref={(n) => { if (n) labelRefs.current.set(o.value, n); else labelRefs.current.delete(o.value) }} className="inline-flex items-center gap-1.5 will-change-transform">
              {o.icon}
              {o.label}
            </span>
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </GlassSurface>
  )
}
