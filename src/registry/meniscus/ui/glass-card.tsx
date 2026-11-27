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
  const [t, setT] = React.useState({ x: 0, y: 0 })
  return (
    <GlassSurface
      ref={ref}
      material={material}
      radius={radius}
      adaptive={adaptive}
      className={cn('p-6 text-[var(--mn-ink,#1f2a33)]', className)}
      style={{ ...(tilt ? { transform: `perspective(900px) rotateX(${t.y}deg) rotateY(${t.x}deg)`, transition: 'transform 300ms cubic-bezier(.2,.8,.2,1)' } : null), ...style }}
      onPointerMove={(e) => {
        if (tilt && e.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const r = e.currentTarget.getBoundingClientRect()
          setT({ x: ((e.clientX - r.left) / r.width - 0.5) * 6, y: -((e.clientY - r.top) / r.height - 0.5) * 6 })
        }
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => { if (tilt) setT({ x: 0, y: 0 }); onPointerLeave?.(e) }}
      {...props}
    />
  )
})

export function GlassCardTitle({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('font-display text-lg font-medium tracking-tight', className)} {...p} />
}
export function GlassCardDescription({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-[var(--mn-ink-muted,#4a5864)]', className)} {...p} />
}
