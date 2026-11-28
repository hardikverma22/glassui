'use client'
import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface } from './glass-surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type GlassBarProps = React.HTMLAttributes<HTMLElement> & {
  /** Slide away while scrolling down, come back when scrolling up. */
  hideOnScroll?: boolean
  /** "fixed" floats over the page (default), "static" sits in flow. */
  position?: 'fixed' | 'static'
  'aria-label'?: string
}

/**
 * A navigation bar that stays readable over anything: the tint and text colour adapt to what is
 * behind it as you scroll over photos, colour and plain page. Optionally slides away on scroll.
 */
export const GlassBar = React.forwardRef<HTMLElement, GlassBarProps>(function GlassBar(
  { className, hideOnScroll = false, position = 'fixed', children, 'aria-label': label = 'Main', ...props },
  ref,
) {
  const elRef = React.useRef<HTMLElement | null>(null)
  const st = React.useRef({ y: createSpring(0, { omega: 14, zeta: 0.7 }), lastY: 0 })
  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) snapSpring(s.y)
    else moving = stepSpring(s.y, dt)
    if (elRef.current) elRef.current.style.transform = `translateY(${s.y.x.toFixed(2)}px)`
    return moving
  })
  React.useEffect(() => {
    if (!hideOnScroll) return
    const onScroll = () => {
      const y = window.scrollY
      const s = st.current
      const down = y > s.lastY + 4 && y > 120
      const up = y < s.lastY - 4
      if (down) s.y.target = -120
      else if (up || y < 120) s.y.target = 0
      s.lastY = y
      wake()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [hideOnScroll, wake])

  return (
    <GlassSurface
      {...slot}
      material="frosted"
      radius="pill"
      adaptive
      ref={(n) => { elRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
      className={cn(
        'z-40 flex items-center gap-1 p-1.5 text-[var(--glass-ink)] transition-colors duration-300',
        position === 'fixed' && 'fixed left-1/2 top-4 w-[min(820px,calc(100%-24px))] -translate-x-1/2',
        className,
      )}
      onFocus={() => { st.current.y.target = 0; wake() }}
    >
      <nav aria-label={label} {...props}>{children}</nav>
    </GlassSurface>
  )
})

export type GlassBarLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & { asChild?: boolean; active?: boolean }

export const GlassBarLink = React.forwardRef<HTMLAnchorElement, GlassBarLinkProps>(function GlassBarLink({ asChild, active, className, ...p }, ref) {
  const Comp = asChild ? Slot : 'a'
  return (
    <Comp
      ref={ref}
      aria-current={active ? 'page' : undefined}
      className={cn(
        // Navigation, not a selector: the current page is marked by a short accent line under the
        // label (Glass Tabs fills a pill instead), so the two never read alike.
        'relative rounded-full px-3.5 py-2 text-sm font-medium text-[var(--glass-ink-muted)] outline-none transition-colors duration-200 hover:text-[var(--glass-ink)]',
        'after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:h-[2.5px] after:w-4 after:-translate-x-1/2 after:scale-x-0 after:rounded-full after:bg-[var(--glass-accent)] after:opacity-0 after:transition-[transform,opacity] after:duration-300 after:ease-[cubic-bezier(.2,.9,.3,1.2)]',
        'hover:after:scale-x-50 hover:after:opacity-40 aria-[current=page]:font-semibold aria-[current=page]:text-[var(--glass-ink)] aria-[current=page]:after:scale-x-100 aria-[current=page]:after:opacity-100',
        'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--glass-focus)]',
        className,
      )}
      {...p}
    />
  )
})
