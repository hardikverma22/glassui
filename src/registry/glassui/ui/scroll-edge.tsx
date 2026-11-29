'use client'
import * as React from 'react'
import { cn, clamp } from '../lib/utils'

export type ScrollEdgeProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Which edges get the effect. Default both. */
  edges?: 'top' | 'bottom' | 'both'
  /** Height of the band, px. Default 56. Match it to the bar that floats over the edge. */
  size?: number
  /**
   * soft: a progressive blur that fades out (for toolbars over scrolling content).
   * hard: blur plus a stronger tint, for pinned headers with text right at the edge.
   */
  variant?: 'soft' | 'hard'
  /** Tint mixed into the band. Default the page's mist colour. */
  tint?: string
  /** Classes for the scrolling element inside. */
  viewportClassName?: string
}

// Four layers, each blurring more and masked to a thinner strip nearer the edge, so the blur
// deepens smoothly toward the edge instead of stopping at a line.
const LAYERS = [
  { blur: 1, from: 0, to: 100 },
  { blur: 3, from: 0, to: 70 },
  { blur: 6, from: 0, to: 45 },
  { blur: 12, from: 0, to: 22 },
]

/**
 * A scroll area whose content fades and blurs where it meets a floating bar, Apple's scroll edge
 * effect. The band only appears once content is actually under it, ramping in over the first few
 * pixels of scroll, so at rest the top of the content is untouched.
 */
export const ScrollEdge = React.forwardRef<HTMLDivElement, ScrollEdgeProps>(function ScrollEdge(
  { edges = 'both', size = 56, variant = 'soft', tint = 'rgb(231 236 239)', className, viewportClassName, children, onScroll, 'aria-label': ariaLabel, ...props },
  ref,
) {
  const viewport = React.useRef<HTMLDivElement | null>(null)
  const topRef = React.useRef<HTMLDivElement | null>(null)
  const bottomRef = React.useRef<HTMLDivElement | null>(null)
  const raf = React.useRef(0)

  const update = React.useCallback(() => {
    raf.current = 0
    const el = viewport.current
    if (!el) return
    // How much content is hidden past each edge, eased in over the first 24px.
    const above = el.scrollTop
    const below = el.scrollHeight - el.clientHeight - el.scrollTop
    if (topRef.current) topRef.current.style.opacity = String(clamp(above / 24, 0, 1))
    if (bottomRef.current) bottomRef.current.style.opacity = String(clamp(below / 24, 0, 1))
  }, [])

  React.useLayoutEffect(() => {
    update()
    const el = viewport.current
    if (!el) return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    for (const c of Array.from(el.children)) ro.observe(c)
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current) }
  }, [update])

  const band = (side: 'top' | 'bottom') => {
    const dir = side === 'top' ? 'to bottom' : 'to top'
    return (
      <div
        ref={side === 'top' ? topRef : bottomRef}
        aria-hidden="true"
        className={cn('glass-scroll-edge pointer-events-none absolute inset-x-0 z-10 opacity-0', side === 'top' ? 'top-0' : 'bottom-0')}
        style={{ height: size }}
      >
        {LAYERS.map((l) => (
          <div
            key={l.blur}
            className="glass-scroll-edge-layer absolute inset-0"
            style={{
              WebkitBackdropFilter: `blur(${l.blur}px)`,
              backdropFilter: `blur(${l.blur}px)`,
              WebkitMaskImage: `linear-gradient(${dir}, #000 ${l.from}%, transparent ${l.to}%)`,
              maskImage: `linear-gradient(${dir}, #000 ${l.from}%, transparent ${l.to}%)`,
            }}
          />
        ))}
        {/* A tint that eases out (extra stops along an ease curve, so it has no visible edge). */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${dir}, color-mix(in srgb, ${tint} ${variant === 'hard' ? 92 : 70}%, transparent) 0%, color-mix(in srgb, ${tint} ${variant === 'hard' ? 70 : 42}%, transparent) 30%, color-mix(in srgb, ${tint} ${variant === 'hard' ? 34 : 16}%, transparent) 62%, transparent 100%)`,
          }}
        />
      </div>
    )
  }

  return (
    <div ref={ref} className={cn('relative isolate overflow-hidden', className)} {...props}>
      {(edges === 'top' || edges === 'both') && band('top')}
      <div
        ref={viewport}
        onScroll={(e) => { if (!raf.current) raf.current = requestAnimationFrame(update); onScroll?.(e as React.UIEvent<HTMLDivElement>) }}
        className={cn('h-full overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)]', viewportClassName)}
        // The scroll area is reachable with the keyboard so it can be scrolled with the arrow keys;
        // a label makes it a named region.
        tabIndex={0}
        {...(ariaLabel ? { role: 'region', 'aria-label': ariaLabel } : {})}
      >
        {children}
      </div>
      {(edges === 'bottom' || edges === 'both') && band('bottom')}
    </div>
  )
})
