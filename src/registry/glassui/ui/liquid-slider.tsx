'use client'
import * as React from 'react'
import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn, clamp, lerp } from '../lib/utils'
import type { Material } from '../lib/glass/materials'
import { createSpring, snapSpring, stepSpring, type Spring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type LiquidSliderProps = Omit<React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>, 'orientation'> & {
  /** Accessible name for the thumb (required when there is no visible label tied with aria-labelledby). */
  'aria-label'?: string
  /** Fill colour (any CSS colour). */
  color?: string
  /** Show the value next to the thumb while dragging. */
  showValue?: boolean
  /** Format the value for screen readers and the bubble. */
  formatValue?: (v: number) => string
  thumbClassName?: string
  /** Tick marks on the track, e.g. `[0, 25, 50, 75, 100]` or `[{ value: 0, label: 'Off' }]`. Labelled ticks show their label under the track. */
  marks?: (number | { value: number; label?: React.ReactNode })[]
}

const THUMB = 34 // rest: a small solid pill, wider than tall
const THUMB_H = 24

/**
 * A slider whose fill behaves like liquid: the front edge is a curved surface that leans as you drag and
 * settles with a wobble when you let go. The thumb is a glass bead that stretches with speed and
 * widens into a lens while held. Pass two values for a range: the liquid fills between the beads.
 */
export const LiquidSlider = React.forwardRef<HTMLSpanElement, LiquidSliderProps>(function LiquidSlider(
  { className, thumbClassName, color = 'var(--glass-accent)', value, defaultValue, onValueChange, min = 0, max = 100, showValue = false, formatValue, marks, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, disabled, onPointerDown, onPointerUp, onLostPointerCapture, ...props },
  ref,
) {
  const controlled = value !== undefined
  const [inner, setInner] = React.useState<number[]>(defaultValue ?? [min])
  const current = controlled ? value! : inner
  const range = current.length > 1
  const fracs = current.map((v) => clamp((v - min) / (max - min || 1), 0, 1))

  const rootRef = React.useRef<HTMLSpanElement | null>(null)
  const fillRef = React.useRef<SVGPathElement | null>(null)
  const sheenRef = React.useRef<SVGPathElement | null>(null)
  const sheenId = React.useId().replace(/:/g, '')
  const bubbleRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const thumbEls = React.useRef<(HTMLElement | null)[]>([])
  const lensRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const fracsRef = React.useRef<number[]>([])
  const glass = React.useRef<(GlassHandle | null)[]>([])
  type T = { pos: Spring; lean: Spring; hold: Spring; last: number }
  const mk = (f: number): T => ({ pos: createSpring(f, { omega: 22, zeta: 0.62 }), lean: createSpring(0, { omega: 9, zeta: 0.32 }), hold: createSpring(0, { omega: 18, zeta: 0.5 }), last: f })
  const thumbs = React.useRef<T[]>([])
  if (thumbs.current.length !== fracs.length) thumbs.current = fracs.map((f, i) => thumbs.current[i] ?? mk(f))
  const active = React.useRef(0)
  const pointerDown = React.useRef(false)

  fracsRef.current = fracs
  const key = fracs.join(',')
  React.useEffect(() => {
    thumbs.current.forEach((t, i) => { t.pos.target = fracs[i] ?? 0 })
    wake()
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const wake = useTicker((dt) => {
    const root = rootRef.current
    const path = fillRef.current
    if (!root || !path) return false
    const reduce = getCapabilities().reducedMotion
    let moving = false
    for (const t of thumbs.current) {
      if (reduce) { snapSpring(t.pos); snapSpring(t.lean, 0); snapSpring(t.hold) }
      else {
        // Held: the liquid sticks to the finger (no lag). Released: jumps travel on the spring.
        if (t.hold.target > 0) { t.pos.omega = 70; t.pos.zeta = 1 } else { t.pos.omega = 22; t.pos.zeta = 0.62 }
        moving = stepSpring(t.pos, dt) || moving
        // Lean follows velocity; when movement stops it springs back past zero (the wobble).
        const vel = dt > 0 ? (t.pos.x - t.last) / dt : 0
        t.lean.target = clamp(vel * 0.9, -1, 1)
        moving = stepSpring(t.lean, dt) || moving
        moving = stepSpring(t.hold, dt) || moving
      }
      t.last = t.pos.x
    }
    const w = root.clientWidth
    const usable = w - THUMB
    const xs = thumbs.current.map((t) => THUMB / 2 + t.pos.x * usable)
    const h = 6
    const cy = 20
    const top = cy - h / 2
    const bot = cy + h / 2
    // A curved cap: the liquid surface bulges and leans with the thumb's motion.
    const cap = (x: number, lean: number, dir: 1 | -1) =>
      `C${x + dir * 0 + lean * 0.6} ${top} ${x + dir * 2 + lean} ${cy - 1} ${x + dir * 2 + lean * 0.8} ${cy} C${x + dir * 2 + lean} ${cy + 1} ${x + lean * 0.6} ${bot}`
    let d: string
    if (!range) {
      const front = Math.max(xs[0], 6)
      const l = thumbs.current[0].lean.x * 9
      d = `M${THUMB / 2 - 4} ${top} H${front - 5} ${cap(front - 5, l, 1)} ${front - 5} ${bot} H${THUMB / 2 - 4} A${h / 2} ${h / 2} 0 0 1 ${THUMB / 2 - 4} ${top} Z`
    } else {
      const a = Math.min(...xs)
      const b = Math.max(...xs)
      const ia = xs.indexOf(a)
      const ib = xs.indexOf(b)
      const la = thumbs.current[ia].lean.x * 9
      const lb = thumbs.current[ib].lean.x * 9
      d = `M${a + 5} ${top} H${b - 5} ${cap(b - 5, lb, 1)} ${b - 5} ${bot} H${a + 5} C${a + 5 + la * 0.6} ${bot} ${a - 2 + la} ${cy + 1} ${a - 2 + la * 0.8} ${cy} C${a - 2 + la} ${cy - 1} ${a + 5 + la * 0.6} ${top} ${a + 5} ${top} Z`
    }
    path.setAttribute('d', d)
    sheenRef.current?.setAttribute('d', d)
    const lo = Math.min(...xs)
    thumbs.current.forEach((t, i) => {
      // Radix jumps the thumb to the new value; draw it where the spring is, so it glides with the liquid.
      const el = thumbEls.current[i]
      if (el) el.style.transform = `translateX(${((t.pos.x - (fracsRef.current[i] ?? t.pos.x)) * usable).toFixed(2)}px)`
      const hold = Math.max(0, Math.min(1, t.hold.x))
      const b = bubbleRefs.current[i]
      if (b) b.style.transform = `translate(${xs[i]}px, ${(-4 * hold).toFixed(2)}px) translateX(-50%) scale(${(1 + hold * 0.12).toFixed(3)})`
      // Inside the lens: the track and the liquid, magnified, cut at the thumb's centre.
      const ln = lensRefs.current[i]
      if (ln) {
        ln.style.opacity = String(hold)
        const grow = hold * 14
        ln.style.left = `${-grow}px`
        ln.style.right = `${-grow}px`
        ln.style.setProperty('--glass-fill-side', range && xs[i] === lo ? 'right' : 'left')
      }
      glass.current[i]?.invalidate()
    })
    return moving
  })

  React.useEffect(() => {
    const onResize = () => wake()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [wake])

  const shapeFor = React.useCallback((i: number) => (w: number, h: number, pad: number) => {
    const t = thumbs.current[i]
    if (!t) return null
    const speed = Math.abs(t.lean.x)
    const hold = t.hold.x
    // Held: the bead opens into a wider lens. Moving: it stretches along the track.
    const hx = w / 2 + hold * 14 + speed * 5
    const hy = h / 2 + hold * 6 - speed * 1.2
    return { cx: pad + w / 2 + t.lean.x * 2, cy: pad + h / 2, hx, hy, r: Math.min(hx, hy), press: hold * 0.6 }
  }, [])
  const liveFor = React.useCallback((i: number) => (): Partial<Material> => {
    const t = thumbs.current[i]
    const h = t ? Math.max(0, Math.min(1, t.hold.x + Math.abs(t.lean.x) * 0.5)) : 0
    return { tint: [1, 1, 1, lerp(0.95, 0.04, h)], refraction: lerp(3, 12, h), magnify: lerp(1, 1.2, h), specular: lerp(0.3, 0.8, h), rim: lerp(0.5, 0.95, h) }
  }, [])
  const shapes = React.useMemo(() => fracs.map((_, i) => shapeFor(i)), [fracs.length, shapeFor]) // eslint-disable-line react-hooks/exhaustive-deps
  const lives = React.useMemo(() => fracs.map((_, i) => liveFor(i)), [fracs.length, liveFor]) // eslint-disable-line react-hooks/exhaustive-deps

  const setHold = (on: boolean, i = active.current) => { const t = thumbs.current[i]; if (t) { t.hold.target = on ? 1 : 0; wake() } }
  // Letting go closes every lens: with two beads close together, Radix may have dragged the other one.
  const releaseAll = () => { for (const t of thumbs.current) t.hold.target = 0; wake() }
  const labels = current.map((v) => (formatValue ? formatValue(v) : String(Math.round(v))))
  const ticks = (marks ?? []).map((m) => (typeof m === 'number' ? { value: m, label: undefined } : m))
  const labelled = ticks.some((t) => t.label != null)
  // A tick reads as part of the liquid once the fill has reached it.
  const filled = (v: number) => (range ? v >= current[0] && v <= current[current.length - 1] : v <= current[0])
  const thumbName = (i: number) => (range && ariaLabel ? `${ariaLabel} ${i === 0 ? 'minimum' : i === current.length - 1 ? 'maximum' : i + 1}` : ariaLabel)

  return (
    <SliderPrimitive.Root
      ref={(n) => { rootRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
      className={cn('relative flex h-10 w-full touch-none select-none items-center', labelled && 'mb-5', disabled && 'opacity-50', className)}
      value={current}
      min={min}
      max={max}
      disabled={disabled}
      onValueChange={(v) => {
        // While dragging, the lens belongs to the bead Radix actually moves.
        if (pointerDown.current) {
          const moved = v.findIndex((x, i) => x !== current[i])
          if (moved >= 0 && moved !== active.current) { active.current = moved; thumbs.current.forEach((t, i) => { t.hold.target = i === moved ? 1 : 0 }); wake() }
        }
        if (!controlled) setInner(v)
        onValueChange?.(v)
      }}
      onPointerDown={(e) => {
        // Radix moves the nearest thumb; hold that one.
        const r = e.currentTarget.getBoundingClientRect()
        const f = (e.clientX - r.left - THUMB / 2) / Math.max(1, r.width - THUMB)
        let best = 0
        thumbs.current.forEach((t, i) => { if (Math.abs(t.pos.x - f) < Math.abs(thumbs.current[best].pos.x - f)) best = i })
        active.current = best
        pointerDown.current = true
        setHold(true, best)
        onPointerDown?.(e)
      }}
      onPointerUp={(e) => { pointerDown.current = false; releaseAll(); onPointerUp?.(e) }}
      onLostPointerCapture={(e) => { pointerDown.current = false; releaseAll(); onLostPointerCapture?.(e) }}
      data-slot="liquid-slider"
      {...props}
    >
      <SliderPrimitive.Track className="absolute inset-x-[9px] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[rgb(31_42_51/0.16)] shadow-[inset_0_1px_1px_rgb(31_42_51/0.12),0_1px_0_rgb(255_255_255/0.6)]">
        <SliderPrimitive.Range className="absolute h-full rounded-full opacity-0" />
      </SliderPrimitive.Track>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-10 w-full overflow-visible">
        <defs>
          <linearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path ref={fillRef} fill={color} />
        <path ref={sheenRef} fill={`url(#${sheenId})`} />
      </svg>
      {ticks.map((t) => {
        const f = clamp((t.value - min) / (max - min || 1), 0, 1)
        const left = `calc(${THUMB / 2}px + ${f} * (100% - ${THUMB}px))`
        return (
          <React.Fragment key={t.value}>
            <span aria-hidden="true" className={cn('pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-200', filled(t.value) ? 'bg-white/80' : 'bg-[rgb(31_42_51/0.32)]')} style={{ left }} />
            {t.label != null && <span aria-hidden="true" className="pointer-events-none absolute top-full -translate-x-1/2 whitespace-nowrap pt-0.5 text-xs font-medium text-[var(--glass-ink-muted)]" style={{ left }}>{t.label}</span>}
          </React.Fragment>
        )
      })}
      {showValue && labels.map((l, i) => (
        <span key={i} ref={(n) => { bubbleRefs.current[i] = n }} aria-hidden="true" className="pointer-events-none absolute -top-6 left-0 rounded-full bg-[var(--glass-ink)] px-2 py-0.5 text-xs font-semibold tabular-nums text-white shadow-[0_4px_10px_-4px_rgb(20_32_42/0.5)]" style={{ transform: `translate(${THUMB / 2}px, 0) translateX(-50%)` }}>
          {l}
        </span>
      ))}
      {current.map((_, i) => (
        <SliderPrimitive.Thumb key={i} {...slot} aria-label={thumbName(i)} aria-labelledby={labelledBy} aria-valuetext={formatValue ? labels[i] : undefined}>
          <GlassSurface
            ref={(n: HTMLElement | null) => { thumbEls.current[i] = n }}
            glassRef={(g) => { glass.current[i] = g }}
            shape={shapes[i]}
            radius="pill"
            fallback="box"
            pad={22}
            liveMaterial={lives[i]}
            material={{ base: 'clear', chroma: 0, bevel: 9, shadow: 0.26, shadowBlur: 8, shadowY: 3 }}
            // Radix focuses the thumb right after a press: keep the lens open while the pointer is down.
            onFocus={() => { active.current = i; if (!pointerDown.current) setHold(false, i) }}
            onKeyDown={() => { active.current = i; const t = thumbs.current[i]; if (t) { t.hold.target = 0.5; wake() } window.setTimeout(() => setHold(false, i), 140) }}
            className={cn('block cursor-grab rounded-full outline-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-[var(--glass-focus)]', thumbClassName)}
            style={{ width: THUMB, height: THUMB_H }}
          >
            <span ref={(n) => { lensRefs.current[i] = n }} aria-hidden="true" className="glass-slider-lens pointer-events-none absolute inset-y-0 overflow-hidden rounded-full opacity-0" style={{ ['--glass-fill' as string]: color }} />
          </GlassSurface>
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  )
})
