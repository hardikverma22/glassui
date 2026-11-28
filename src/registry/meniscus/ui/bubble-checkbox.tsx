'use client'
import * as React from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { cn, lerp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'
import type { Material } from '../lib/glass/materials'

export type BubbleCheckboxProps = React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
  color?: string
  size?: number
}

/**
 * A checkbox like bubble wrap: checking pops the glass dome flat while liquid colour rises and the
 * mark draws itself; unchecking re-inflates it. Supports indeterminate. Radix Checkbox underneath.
 */
export const BubbleCheckbox = React.forwardRef<HTMLButtonElement, BubbleCheckboxProps>(function BubbleCheckbox(
  { className, color = 'var(--mn-accent)', size = 24, checked, defaultChecked, onCheckedChange, onPointerDown, onPointerUp, onPointerLeave, style, ...props },
  ref,
) {
  const controlled = checked !== undefined
  const [inner, setInner] = React.useState<CheckboxPrimitive.CheckedState>(defaultChecked ?? false)
  const state = controlled ? checked! : inner
  const on = state !== false
  const glass = React.useRef<GlassHandle | null>(null)
  const markRef = React.useRef<SVGPathElement | null>(null)
  const fillRef = React.useRef<HTMLSpanElement | null>(null)
  const st = React.useRef({ v: createSpring(on ? 1 : 0, { omega: 16, zeta: 0.62 }), pop: createSpring(0, { omega: 26, zeta: 0.32 }), press: createSpring(0, { omega: 22, zeta: 0.6 }) })

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    for (const sp of [s.v, s.pop, s.press]) {
      if (getCapabilities().reducedMotion) snapSpring(sp)
      else if (stepSpring(sp, dt)) moving = true
    }
    const v = Math.max(0, Math.min(1, s.v.x))
    if (fillRef.current) fillRef.current.style.transform = `translateY(${((1 - v) * 100).toFixed(2)}%)`
    if (markRef.current) markRef.current.style.strokeDashoffset = String(((1 - Math.max(0, (v - 0.35) / 0.65)) * 20).toFixed(2))
    glass.current?.invalidate()
    return moving
  })
  React.useEffect(() => {
    const s = st.current
    s.v.target = on ? 1 : 0
    s.pop.v = on ? -9 : 7
    wake()
  }, [on, wake])

  const shape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    const squash = s.pop.x * 2.2 + s.press.x * 2
    return { cx: pad + w / 2, cy: pad + h / 2, hx: w / 2 + squash * 0.6, hy: h / 2 - squash * 0.5, r: Math.min(w, h) * 0.32, press: s.press.x }
  }, [])
  const live = React.useCallback((): Partial<Material> => {
    const v = Math.max(0, Math.min(1, st.current.v.x))
    // The dome flattens when checked: less bend, less magnification.
    return { refraction: lerp(10, 4, v), magnify: lerp(1.18, 1.02, v), tint: [1, 1, 1, lerp(0.35, 0.08, v)] }
  }, [])

  return (
    <CheckboxPrimitive.Root
      ref={ref}
      checked={state}
      onCheckedChange={(v) => { if (!controlled) setInner(v); onCheckedChange?.(v) }}
      onPointerDown={(e) => { st.current.press.target = 1; wake(); onPointerDown?.(e) }}
      onPointerUp={(e) => { st.current.press.target = 0; wake(); onPointerUp?.(e) }}
      onPointerLeave={(e) => { st.current.press.target = 0; wake(); onPointerLeave?.(e) }}
      className={cn('group relative inline-grid shrink-0 cursor-pointer place-items-center rounded-[8px] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-[var(--mn-focus)] disabled:cursor-not-allowed disabled:opacity-50', className)}
      style={{ width: size, height: size, ...style }}
      data-slot="bubble-checkbox"
      {...props}
    >
      <GlassSurface aria-hidden="true" glassRef={glass} shape={shape} liveMaterial={live} pad={12} material={{ base: 'clear', chroma: 0, bevel: 7, shadow: 0.08, shadowBlur: 4, shadowY: 1 }} className="pointer-events-none absolute inset-0" />
      {/* The liquid sits on top of the dome so it reads clearly; a sheen keeps it glassy. */}
      <span className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]">
        <span ref={fillRef} className="absolute inset-0" style={{ background: color, transform: `translateY(${on ? 0 : 100}%)` }}>
          <span className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_15%,rgb(255_255_255/0.5),transparent_55%)]" />
          <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_-2px_4px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.45)]" />
        </span>
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1.5px_rgb(31_42_51/0.55)]" />
      <CheckboxPrimitive.Indicator forceMount className="relative z-10 grid place-items-center">
        <svg aria-hidden="true" width={size * 0.58} height={size * 0.58} viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {state === 'indeterminate' ? <path d="M3.5 7h7" /> : <path ref={markRef} d="M3 7.4 5.8 10 11 4" strokeDasharray="20" strokeDashoffset={on ? 0 : 20} />}
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
})
