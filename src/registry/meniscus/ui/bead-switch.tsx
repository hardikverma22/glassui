'use client'
import * as React from 'react'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'

export type BeadSwitchProps = React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> & {
  /** Colour of the liquid that fills the track when on. */
  color?: string
}

const W = 52
const H = 32
const BEAD = 26

/**
 * An on/off switch with a large, unmistakable state: a glass bead rolls across and liquid colour
 * fills the track behind it. Built on Radix Switch (role="switch", Space/Enter).
 */
export const BeadSwitch = React.forwardRef<HTMLButtonElement, BeadSwitchProps>(function BeadSwitch(
  { className, color = 'var(--lake, #2f6f96)', checked, defaultChecked, onCheckedChange, ...props },
  ref,
) {
  const controlled = checked !== undefined
  const [inner, setInner] = React.useState(!!defaultChecked)
  const on = controlled ? !!checked : inner

  const fillRef = React.useRef<HTMLSpanElement | null>(null)
  const bead = React.useRef<GlassHandle | null>(null)
  const st = React.useRef({ x: createSpring(on ? 1 : 0, { omega: 17, zeta: 0.5 }), press: createSpring(0, { omega: 20, zeta: 0.55 }), last: on ? 1 : 0, vel: 0 })

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) { snapSpring(s.x); snapSpring(s.press) }
    else { moving = stepSpring(s.x, dt) || moving; moving = stepSpring(s.press, dt) || moving }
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
    const swell = Math.sin(Math.min(Math.max(s.x.x, 0), 1) * Math.PI) * 2.5
    const hx = BEAD / 2 + stretch + swell + s.press.x * 4
    const hy = BEAD / 2 - stretch * 0.25 + swell * 0.6 - s.press.x * 1
    return { cx: pad + x, cy: pad + h / 2, hx, hy, r: Math.min(hx, hy), press: s.press.x }
  }, [])

  return (
    <SwitchPrimitive.Root
      ref={ref}
      checked={on}
      onCheckedChange={(v) => { if (!controlled) setInner(v); onCheckedChange?.(v) }}
      onPointerDown={() => { st.current.press.target = 1; wake() }}
      onPointerUp={() => { st.current.press.target = 0; wake() }}
      onPointerLeave={() => { st.current.press.target = 0; wake() }}
      className={cn(
        'group relative inline-flex shrink-0 cursor-pointer items-center rounded-full outline-none',
        'bg-[rgb(31_42_51/0.14)] shadow-[inset_0_1px_3px_rgb(31_42_51/0.22)] disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-focus)]',
        className,
      )}
      style={{ width: W, height: H }}
      data-slot="bead-switch"
      {...props}
    >
      <span ref={fillRef} aria-hidden="true" className="absolute left-0 top-0 h-full rounded-full" style={{ background: color, width: H, opacity: on ? 1 : 0 }} />
      <SwitchPrimitive.Thumb asChild>
        <GlassSurface
          glassRef={bead}
          shape={shape}
          pad={16}
          aria-hidden="true"
          material={{ base: 'clear', tint: [1, 1, 1, 0.55], refraction: 9, bevel: 8, magnify: 1.1, shadow: 0.28, shadowBlur: 6, shadowY: 2 }}
          className="pointer-events-none absolute inset-0"
          style={{ borderRadius: 999 }}
        >
          <span
            className="mn-fallback mn-fallback-glass absolute rounded-full transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]"
            style={{ width: BEAD, height: BEAD, left: (H - BEAD) / 2, top: (H - BEAD) / 2, transform: on ? `translateX(${W - H}px)` : undefined }}
          />
        </GlassSurface>
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
})
