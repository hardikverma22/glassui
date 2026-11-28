'use client'
import * as React from 'react'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import { cn, lerp } from '../lib/utils'
import type { Material } from '../lib/glass/materials'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type BeadSwitchProps = React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> & {
  /** Colour of the liquid that fills the track when on. */
  color?: string
}

/** 0 at rest (solid white bead), 1 while pressed or crossing (clear lens). Smoothed by its own spring. */
const beadLens = (s: { lens: { x: number } }) => Math.min(1, Math.max(0, s.lens.x))

const W = 52
const H = 32
const BEAD = 26

/**
 * An on/off switch with a large, unmistakable state: a glass bead rolls across and liquid colour
 * fills the track behind it. Built on Radix Switch (role="switch", Space/Enter).
 */
export const BeadSwitch = React.forwardRef<HTMLButtonElement, BeadSwitchProps>(function BeadSwitch(
  { className, color = 'var(--glass-accent)', checked, defaultChecked, onCheckedChange, onPointerDown, onPointerUp, onPointerLeave, style, ...props },
  ref,
) {
  const controlled = checked !== undefined
  const [inner, setInner] = React.useState(!!defaultChecked)
  const on = controlled ? !!checked : inner

  const fillRef = React.useRef<HTMLSpanElement | null>(null)
  const bead = React.useRef<GlassHandle | null>(null)
  const st = React.useRef({ x: createSpring(on ? 1 : 0, { omega: 17, zeta: 0.62 }), press: createSpring(0, { omega: 20, zeta: 0.55 }), lens: createSpring(0, { omega: 16, zeta: 0.95 }), last: on ? 1 : 0, vel: 0 })

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    // The lens opens with distance still to travel and closes continuously as the bead arrives.
    s.lens.target = Math.min(1, Math.max(s.press.target, Math.abs(s.x.target - s.x.x) * 2.4))
    if (getCapabilities().reducedMotion) { snapSpring(s.x); snapSpring(s.press); snapSpring(s.lens) }
    else { moving = stepSpring(s.x, dt) || moving; moving = stepSpring(s.press, dt) || moving; moving = stepSpring(s.lens, dt) || moving }
    s.vel = dt > 0 ? (s.x.x - s.last) / dt : 0
    s.last = s.x.x
    const f = fillRef.current
    if (f) {
      const p = Math.min(Math.max(s.x.x, 0), 1)
      f.style.width = `${H + p * (W - H)}px`
      f.style.opacity = String(Math.min(1, p * 1.6))
    }
    bead.current?.invalidate()
    return moving
  })

  React.useEffect(() => { st.current.x.target = on ? 1 : 0; wake() }, [on, wake])

  const shape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    const travel = W - BEAD - (H - BEAD)
    const x = (H - BEAD) / 2 + BEAD / 2 + s.x.x * travel
    const stretch = Math.min(Math.abs(s.vel) * 0.9, 7)
    const lens = beadLens(s)
    const hx = BEAD / 2 + stretch * 0.6 + lens * 7
    const hy = BEAD / 2 - stretch * 0.15 + lens * 4.5
    return { cx: pad + x, cy: pad + h / 2, hx, hy, r: Math.min(hx, hy), press: s.press.x }
  }, [])

  const live = React.useCallback((): Partial<Material> => {
    const l = beadLens(st.current)
    return { tint: [1, 1, 1, lerp(0.96, 0.04, l)], refraction: lerp(3, 12, l), magnify: lerp(1, 1.18, l), specular: lerp(0.3, 0.8, l), rim: lerp(0.5, 0.95, l) }
  }, [])

  return (
    <SwitchPrimitive.Root
      ref={ref}
      checked={on}
      onCheckedChange={(v) => { if (!controlled) setInner(v); onCheckedChange?.(v) }}
      onPointerDown={(e) => { st.current.press.target = 1; wake(); onPointerDown?.(e) }}
      onPointerUp={(e) => { st.current.press.target = 0; wake(); onPointerUp?.(e) }}
      onPointerLeave={(e) => { st.current.press.target = 0; wake(); onPointerLeave?.(e) }}
      className={cn(
        'group relative inline-flex shrink-0 cursor-pointer items-center rounded-full outline-none',
        'bg-[rgb(31_42_51/0.3)] shadow-[inset_0_0_0_1px_rgb(31_42_51/0.35),inset_0_1px_3px_rgb(31_42_51/0.25)] disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--glass-focus)]',
        className,
      )}
      style={{ width: W, height: H, ...style }}
      data-slot="bead-switch"
      {...props}
    >
      <span ref={fillRef} aria-hidden="true" className="absolute left-0 top-0 h-full rounded-full" style={{ background: color, width: H, opacity: on ? 1 : 0 }} />
      <SwitchPrimitive.Thumb {...slot}>
        <GlassSurface
          glassRef={bead}
          shape={shape}
          pad={16}
          aria-hidden="true"
          liveMaterial={live}
          material={{ base: 'clear', chroma: 0, bevel: 8, shadow: 0.26, shadowBlur: 7, shadowY: 2.5 }}
          className="pointer-events-none absolute inset-0"
          style={{ borderRadius: 999 }}
        >
          <span
            className="glass-fallback glass-fallback-glass absolute rounded-full transition-transform duration-300 ease-out"
            style={{ width: BEAD, height: BEAD, left: (H - BEAD) / 2, top: (H - BEAD) / 2, transform: on ? `translateX(${W - H}px)` : undefined }}
          />
        </GlassSurface>
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
})
