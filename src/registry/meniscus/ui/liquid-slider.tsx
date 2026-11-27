'use client'
import * as React from 'react'
import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn, clamp, lerp } from '../lib/utils'
import type { Material } from '../lib/glass/materials'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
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
}

const THUMB = 26

/**
 * A slider whose fill behaves like liquid: the front edge is a meniscus that leans as you drag and
 * settles with a wobble when you let go. The thumb is a glass bead that stretches with speed and
 * widens into a lens while held.
 */
export const LiquidSlider = React.forwardRef<HTMLSpanElement, LiquidSliderProps>(function LiquidSlider(
  { className, thumbClassName, color = 'var(--mn-accent)', value, defaultValue, onValueChange, min = 0, max = 100, showValue = false, formatValue, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, disabled, onPointerDown, onPointerUp, onLostPointerCapture, ...props },
  ref,
) {
  const controlled = value !== undefined
  const [inner, setInner] = React.useState<number[]>(defaultValue ?? [min])
  const current = controlled ? value! : inner
  const frac = (current[0] - min) / (max - min || 1)

  const rootRef = React.useRef<HTMLSpanElement | null>(null)
  const fillRef = React.useRef<SVGPathElement | null>(null)
  const sheenRef = React.useRef<SVGPathElement | null>(null)
  const sheenId = React.useId().replace(/:/g, '')
  const bubbleRef = React.useRef<HTMLSpanElement | null>(null)
  const glass = React.useRef<GlassHandle | null>(null)
  const st = React.useRef({ pos: createSpring(frac, { omega: 22, zeta: 0.62 }), lean: createSpring(0, { omega: 9, zeta: 0.32 }), hold: createSpring(0, { omega: 18, zeta: 0.5 }), dragging: false, lastPos: frac })

  React.useEffect(() => {
    st.current.pos.target = clamp(frac, 0, 1)
    wake()
  }, [frac]) // eslint-disable-line react-hooks/exhaustive-deps

  const wake = useTicker((dt) => {
    const s = st.current
    const root = rootRef.current
    const path = fillRef.current
    if (!root || !path) return false
    const reduce = getCapabilities().reducedMotion
    let moving = false
    if (reduce) { snapSpring(s.pos); snapSpring(s.lean, 0); snapSpring(s.hold) }
    else {
      moving = stepSpring(s.pos, dt) || moving
      // Lean follows velocity; when movement stops the lean springs back past zero (the wobble).
      const vel = dt > 0 ? (s.pos.x - s.lastPos) / dt : 0
      s.lean.target = clamp(vel * 0.9, -1, 1)
      moving = stepSpring(s.lean, dt) || moving
      moving = stepSpring(s.hold, dt) || moving
    }
    s.lastPos = s.pos.x
    const w = root.clientWidth
    const usable = w - THUMB
    const x = THUMB / 2 + s.pos.x * usable
    const h = 6
    const cy = 20
    const lean = s.lean.x * 9
    const front = Math.max(x, 6)
    const d = `M${THUMB / 2 - 4} ${cy - h / 2} H${front - 5} C${front + lean * 0.6} ${cy - h / 2} ${front + 2 + lean} ${cy - 1} ${front + 2 + lean * 0.8} ${cy} C${front + 2 + lean} ${cy + 1} ${front + lean * 0.6} ${cy + h / 2} ${front - 5} ${cy + h / 2} H${THUMB / 2 - 4} A${h / 2} ${h / 2} 0 0 1 ${THUMB / 2 - 4} ${cy - h / 2} Z`
    path.setAttribute('d', d)
    sheenRef.current?.setAttribute('d', d)
    if (bubbleRef.current) bubbleRef.current.style.transform = `translate(${x}px, 0) translateX(-50%) scale(${0.6 + s.hold.x * 0.4})`
    if (bubbleRef.current) bubbleRef.current.style.opacity = String(s.hold.x)
    glass.current?.invalidate()
    return moving
  })

  React.useEffect(() => {
    const onResize = () => wake()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [wake])

  const shape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    const speed = Math.abs(s.lean.x)
    const hold = s.hold.x
    // Held: the bead opens into a wider lens. Moving: it stretches along the track.
    const hx = w / 2 + hold * 11 + speed * 6
    const hy = h / 2 + hold * 5 - speed * 1.5
    return { cx: pad + w / 2 + s.lean.x * 2, cy: pad + h / 2, hx, hy, r: Math.min(hx, hy), press: hold * 0.6 }
  }, [])

  const live = React.useCallback((): Partial<Material> => {
    const h = Math.max(0, Math.min(1, st.current.hold.x + Math.abs(st.current.lean.x) * 0.5))
    return { tint: [1, 1, 1, lerp(0.95, 0.04, h)], refraction: lerp(3, 12, h), magnify: lerp(1, 1.2, h), specular: lerp(0.3, 0.8, h), rim: lerp(0.5, 0.95, h) }
  }, [])

  const setHold = (on: boolean) => { st.current.hold.target = on ? 1 : 0; wake() }
  const label = formatValue ? formatValue(current[0]) : String(Math.round(current[0]))

  return (
    <SliderPrimitive.Root
      ref={(n) => { rootRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
      className={cn('relative flex h-10 w-full touch-none select-none items-center', disabled && 'opacity-50', className)}
      value={current}
      min={min}
      max={max}
      disabled={disabled}
      onValueChange={(v) => { if (!controlled) setInner(v); onValueChange?.(v) }}
      onPointerDown={(e) => { setHold(true); onPointerDown?.(e) }}
      onPointerUp={(e) => { setHold(false); onPointerUp?.(e) }}
      onLostPointerCapture={(e) => { setHold(false); onLostPointerCapture?.(e) }}
      data-slot="liquid-slider"
      {...props}
    >
      <SliderPrimitive.Track className="absolute inset-x-[9px] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[rgb(31_42_51/0.32)] shadow-[inset_0_1px_1.5px_rgb(31_42_51/0.25),0_1px_0_rgb(255_255_255/0.6)]">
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
      {showValue && (
        <span ref={bubbleRef} aria-hidden="true" className="pointer-events-none absolute -top-7 left-0 rounded-full bg-[var(--mn-ink)] px-2 py-0.5 text-xs font-medium tabular-nums text-white opacity-0">
          {label}
        </span>
      )}
      <SliderPrimitive.Thumb {...slot} aria-label={ariaLabel} aria-labelledby={labelledBy} aria-valuetext={formatValue ? label : undefined}>
        <GlassSurface
          glassRef={glass}
          shape={shape}
          radius="pill"
          fallback="box"
          pad={22}
          liveMaterial={live}
          material={{ base: 'clear', chroma: 0, bevel: 9, shadow: 0.26, shadowBlur: 8, shadowY: 3 }}
          onFocus={() => setHold(false)}
          onKeyDown={() => { st.current.hold.target = 0.5; wake(); window.setTimeout(() => setHold(false), 140) }}
          className={cn('block cursor-grab rounded-full outline-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mn-focus)]', thumbClassName)}
          style={{ width: THUMB, height: THUMB }}
        />
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  )
})
