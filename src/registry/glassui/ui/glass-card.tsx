'use client'
import * as React from 'react'
import { cn } from '../lib/utils'
import { GlassSurface, type GlassSurfaceProps } from './glass-surface'

export type GlassCardProps = GlassSurfaceProps & {
  /** Tilt slightly toward the pointer, like a pane catching the light. */
  tilt?: boolean
}

/** A content surface. Frosted body, refracting rim, and text that stays readable (adaptive tint). */
export const GlassCard = React.forwardRef<HTMLElement, GlassCardProps>(function GlassCard(
  { className, tilt = false, material = 'frosted', radius = 28, adaptive = true, onPointerMove, onPointerLeave, style, ...props },
  ref,
) {
  const raf = React.useRef(0)
  const tiltTo = (el: HTMLElement, x: number, y: number) => {
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => { el.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg)` })
  }
  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return (
    <GlassSurface
      ref={ref}
      material={material}
      radius={radius}
      adaptive={adaptive}
      className={cn('p-6 text-[var(--glass-ink)]', className)}
      style={{ ...(tilt ? { transition: 'transform 300ms cubic-bezier(.2,.8,.2,1)' } : null), ...style }}
      onPointerMove={(e) => {
        if (tilt && e.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const r = e.currentTarget.getBoundingClientRect()
          tiltTo(e.currentTarget, ((e.clientX - r.left) / r.width - 0.5) * 6, -((e.clientY - r.top) / r.height - 0.5) * 6)
        }
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => { if (tilt) tiltTo(e.currentTarget, 0, 0); onPointerLeave?.(e) }}
      {...props}
    />
  )
})

export function GlassCardTitle({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('font-[family-name:var(--glass-font-display)] text-lg font-medium tracking-tight', className)} {...p} />
}
export function GlassCardDescription({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-[var(--glass-ink-muted)]', className)} {...p} />
}
