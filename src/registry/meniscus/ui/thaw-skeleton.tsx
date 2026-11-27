'use client'
import * as React from 'react'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface } from './glass-surface'

export type ThawProps = {
  /** While true, the content sits under frost. When it turns false, the frost thaws away. */
  loading: boolean
  children: React.ReactNode
  className?: string
  /** Announced to screen readers while loading. */
  loadingLabel?: string
  radius?: number
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Loading states as frost instead of shimmer. Content waits under a pane of ice that breathes with
 * slow light; when it arrives, the ice thaws from the edges inward and lets go.
 */
export function Thaw({ loading, children, className, loadingLabel = 'Loading', radius = 22, ref }: ThawProps) {
  const iceRef = React.useRef<HTMLDivElement | null>(null)
  const [showIce, setShowIce] = React.useState(loading)
  const st = React.useRef({ t: createSpring(loading ? 0 : 1, { omega: 5, zeta: 1 }) })

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) snapSpring(s.t)
    else moving = stepSpring(s.t, dt)
    const ice = iceRef.current
    if (ice) {
      // Thaw from the edges inward: the clear region grows from the border toward the centre.
      const t = Math.max(0, Math.min(1, s.t.x))
      const inner = Math.max(0, 100 - t * 130)
      const m = `radial-gradient(closest-side, #000 ${inner.toFixed(1)}%, transparent ${Math.min(100, inner + 28).toFixed(1)}%)`
      ice.style.maskImage = m
      ice.style.webkitMaskImage = m
      ice.style.opacity = String(1 - Math.max(0, (t - 0.7) / 0.3))
    }
    if (!moving && s.t.x >= 1) setShowIce(false)
    return moving
  })

  React.useEffect(() => {
    const s = st.current
    if (loading) { setShowIce(true); snapSpring(s.t, 0) }
    else s.t.target = 1
    wake()
  }, [loading, wake])

  return (
    <div ref={ref} className={cn('relative', className)} aria-busy={loading || undefined}>
      <div inert={loading || undefined} className={cn('transition-[filter] duration-700', loading && 'blur-[2px] saturate-50')}>{children}</div>
      {showIce && (
        <div ref={iceRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
          <GlassSurface material={{ base: 'frosted', frost: 22, tint: [0.96, 0.98, 1, 0.62], refraction: 18, rim: 0.95 }} radius={radius} className="mn-ice size-full overflow-hidden" />
        </div>
      )}
      {loading && <span className="sr-only" role="status">{loadingLabel}</span>}
    </div>
  )
}

/** A frosted placeholder block (line, avatar, card) that breathes while you wait. */
export function ThawBlock({ className, radius = 12 }: { className?: string; radius?: number | 'pill' }) {
  return <GlassSurface aria-hidden="true" material={{ base: 'frosted', frost: 16, tint: [0.95, 0.97, 1, 0.55] }} radius={radius} className={cn('mn-ice block h-4 overflow-hidden', className)} />
}
