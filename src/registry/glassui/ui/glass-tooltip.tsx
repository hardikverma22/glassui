'use client'
import * as React from 'react'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type GlassTooltipProps = {
  /** What the tooltip says. Keep it short. */
  content: React.ReactNode
  children: React.ReactElement
  side?: 'top' | 'right' | 'bottom' | 'left'
  sideOffset?: number
  delay?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Clear light glass (default) or smoky dark glass. */
  tone?: 'light' | 'dark'
  className?: string
}

const HasProvider = React.createContext(false)

/** Wrap your app (or a section) once so tooltips share timing. */
export const GlassTooltipProvider = ({ children, delay = 350 }: { children: React.ReactNode; delay?: number }) => (
  <TooltipPrimitive.Provider delayDuration={delay} skipDelayDuration={250}><HasProvider.Provider value>{children}</HasProvider.Provider></TooltipPrimitive.Provider>
)

/**
 * A small glass lens that condenses out of the edge of its trigger and settles with a soft bounce.
 * Radix Tooltip underneath: opens on hover and keyboard focus, closes on Escape.
 */
export function GlassTooltip({ content, children, side = 'top', sideOffset = 10, delay, open: openProp, defaultOpen, onOpenChange, tone = 'light', className }: GlassTooltipProps) {
  const hasProvider = React.useContext(HasProvider)
  const [inner, setInner] = React.useState(!!defaultOpen)
  const open = openProp ?? inner
  const setOpen = (v: boolean) => { if (openProp === undefined) setInner(v); onOpenChange?.(v) }
  // Stay mounted while the lens shrinks away, then unmount.
  const [mounted, setMounted] = React.useState(open)
  React.useEffect(() => { if (open) setMounted(true) }, [open])
  const glass = React.useRef<GlassHandle | null>(null)
  const textRef = React.useRef<HTMLSpanElement | null>(null)
  const st = React.useRef({ g: createSpring(0, { omega: 20, zeta: 0.55 }) })
  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) snapSpring(s.g)
    else moving = stepSpring(s.g, dt)
    if (textRef.current) textRef.current.style.opacity = String(Math.max(0, Math.min(1, (s.g.x - 0.5) / 0.5)))
    glass.current?.invalidate()
    if (!moving && s.g.target === 0) setMounted(false)
    return moving
  })
  React.useEffect(() => { const s = st.current; s.g.target = open ? 1 : 0; if (open) s.g.x = Math.min(s.g.x, 0.05); wake() }, [open, wake])

  const shape = React.useCallback((w: number, h: number, pad: number) => {
    const g = Math.max(0, st.current.g.x)
    // Grow from the edge facing the trigger.
    const ax = side === 'left' ? 1 : side === 'right' ? -1 : 0
    const ay = side === 'top' ? 1 : side === 'bottom' ? -1 : 0
    const hx = Math.max(4, (w / 2) * Math.min(1.04, 0.25 + g * 0.79))
    const hy = Math.max(4, (h / 2) * Math.min(1.08, 0.35 + g * 0.73))
    return { cx: pad + w / 2 + ax * (w / 2 - hx), cy: pad + h / 2 + ay * (h / 2 - hy), hx, hy, r: Math.min(hx, hy), alpha: Math.min(1, g * 1.6) }
  }, [side])

  const tree = (
    <TooltipPrimitive.Root open={open || mounted} onOpenChange={setOpen} delayDuration={delay}>
      <TooltipPrimitive.Trigger {...slot}>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content side={side} sideOffset={sideOffset} collisionPadding={8} className="pointer-events-none z-[70]">
          <GlassSurface
            glassRef={glass}
            shape={shape}
            pad={16}
            adaptive={tone === 'light'}
            material={tone === 'light'
              ? { base: 'clear', frost: 2, tint: [1, 1, 1, 0.26], refraction: 10, bevel: 9, magnify: 1.04, rim: 0.95, specular: 0.7, shadow: 0.06, shadowBlur: 8, shadowY: 2 }
              : { base: 'dark', frost: 6, tint: [0.1, 0.13, 0.17, 0.62], refraction: 9, bevel: 9, rim: 0.6, shadow: 0.08, shadowBlur: 8, shadowY: 2 }}
            className={cn('glass-tooltip rounded-full px-3 py-1.5 text-[13px] font-medium', tone === 'light' ? 'text-[var(--glass-ink)]' : 'glass-fallback-dark text-white', className)}
            data-tone={tone}
          >
            <span ref={textRef} style={{ opacity: 0 }}>{content}</span>
          </GlassSurface>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
  // Works without a provider too; a provider just shares timing between tooltips.
  return hasProvider ? tree : <TooltipPrimitive.Provider delayDuration={350} skipDelayDuration={250}>{tree}</TooltipPrimitive.Provider>
}
