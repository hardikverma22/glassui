'use client'
import * as React from 'react'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { cn, lerp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'
import type { Material } from '../lib/glass/materials'

export type SegmentOption = { value: string; label: React.ReactNode; icon?: React.ReactNode; disabled?: boolean }

export type SegmentedControlProps = {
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
 * Pick one of a few views. At rest the selection is a solid pill. Press and it swells into clear
 * glass that magnifies the labels it passes, glides to the new option and settles back to solid in
 * one motion. Built on Radix Toggle Group (roving focus, arrow keys).
 */
export function SegmentedControl({ options, value, defaultValue, onValueChange, size = 'md', className, fill = false, disabled, ref, ...aria }: SegmentedControlProps) {
  const controlled = value !== undefined
  const [inner, setInner] = React.useState(defaultValue ?? options[0]?.value)
  const current = controlled ? value : inner

  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const itemRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const labelRefs = React.useRef(new Map<string, HTMLSpanElement>())
  const drop = React.useRef<GlassHandle | null>(null)
  const fallbackRef = React.useRef<HTMLSpanElement | null>(null)
  // One body: position and width share one calm spring. The lens (0 = solid pill, 1 = clear,
  // swollen glass) has its own spring and starts closing just before the body arrives, so the
  // shrink and the arrival blend into a single settle.
  const st = React.useRef({
    x: createSpring(0, { omega: 15, zeta: 0.78 }),
    w: createSpring(0, { omega: 15, zeta: 0.78 }),
    lens: createSpring(0, { omega: 18, zeta: 0.92 }),
    down: false,
    ready: false,
  })

  const measure = React.useCallback((instant: boolean) => {
    const el = current ? itemRefs.current.get(current) : null
    if (!el) return
    const s = st.current
    const cx = el.offsetLeft + el.offsetWidth / 2
    s.x.target = cx
    s.w.target = el.offsetWidth
    if (instant || !s.ready || getCapabilities().reducedMotion) {
      snapSpring(s.x); snapSpring(s.w)
      s.ready = true
    }
    wake()
  }, [current]) // eslint-disable-line react-hooks/exhaustive-deps

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    const reduce = getCapabilities().reducedMotion
    // The lens follows the distance still to travel, so it closes continuously on the approach
    // (no threshold, no snap at the end).
    const left = Math.abs(s.x.x - s.x.target) / Math.max(s.w.target * 0.4, 8)
    s.lens.target = s.down ? 1 : Math.min(1, left)
    for (const sp of [s.x, s.w, s.lens]) {
      if (reduce) snapSpring(sp)
      else if (stepSpring(sp, dt)) moving = true
    }
    // Labels under the droplet are magnified, as if seen through it.
    const lens = Math.max(0, Math.min(1, s.lens.x))
    for (const [v, span] of labelRefs.current) {
      const btn = itemRefs.current.get(v)
      if (!btn) continue
      const c = btn.offsetLeft + btn.offsetWidth / 2
      const near = Math.max(0, 1 - Math.abs(c - s.x.x) / Math.max(s.w.x * 0.75, 1))
      span.style.transform = lens > 0.01 && near > 0 ? `scale(${(1 + 0.08 * lens * near).toFixed(4)})` : ''
    }
    drop.current?.invalidate()
    const fb = fallbackRef.current
    if (fb) { fb.style.left = `${s.x.x - s.w.x / 2}px`; fb.style.width = `${s.w.x}px` }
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
    // Allow a little overshoot either side so the swell breathes as it settles.
    const p = Math.max(0, Math.min(1.08, s.lens.x))
    const hyRest = h / 2 - inset
    // Swell proportionally: +10 % wider, +30 % taller, from the pill's own size.
    const hx = Math.max(s.w.x / 2, hyRest) + 2 * p
    const hy = hyRest + 2 * p
    // Never hang past the ends of the track.
    const cx = Math.min(Math.max(s.x.x, hx - 2), w - hx + 2)
    return { cx: pad + cx, cy: pad + h / 2, hx, hy, r: hy, press: Math.max(0, p) * 0.3 }
  }, [])

  const live = React.useCallback((): Partial<Material> => {
    const l = Math.max(0, Math.min(1, st.current.lens.x))
    const lc = l * l // stay solid a little longer, then clear quickly (no muddy midpoint)
    return {
      tint: [1, 1, 1, lerp(0.97, 0.03, lc)],
      refraction: lerp(3, 14, l) * lerp(0.2, 1, l),
      bevel: lerp(6, 11, l),
      magnify: lerp(1, 1.06, l),
      specular: lerp(0.25, 0.75, l),
      rim: lerp(0.45, 0.95, l),
      shadow: lerp(0.14, 0.12, l),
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
              'text-[var(--mn-ink-muted)] hover:text-[var(--mn-ink)] data-[state=on]:text-[var(--mn-ink)] disabled:opacity-40 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-[var(--mn-focus)]',
              size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-sm',
              fill && 'flex-1',
            )}
          >
            <span ref={(n) => { if (n) labelRefs.current.set(o.value, n); else labelRefs.current.delete(o.value) }} className="inline-flex items-center gap-1.5 will-change-transform [&_svg]:size-4 [&_svg]:shrink-0">
              {o.icon}
              {o.label}
            </span>
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </GlassSurface>
  )
}

/** @deprecated Renamed to SegmentedControl. */
export const DropletSegmented = SegmentedControl
/** @deprecated Renamed to SegmentedControlProps. */
export type DropletSegmentedProps = SegmentedControlProps
