'use client'
import * as React from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { cn } from '../lib/utils'
import { GlassSurface } from './glass-surface'

export type ThawProps = {
  /** While true, the content sits under frost. When it turns false, the frost melts away. */
  loading: boolean
  children: React.ReactNode
  className?: string
  /** Announced to screen readers while loading. */
  loadingLabel?: string
  radius?: number
  ref?: React.Ref<HTMLDivElement>
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Loading states as frost instead of grey bars. Content waits under a pane of frosted glass with a
 * slow, soft light passing through it; when it arrives, the frost melts away and the content comes
 * into focus underneath.
 */
export function Thaw({ loading, children, className, loadingLabel = 'Loading', radius = 22, ref }: ThawProps) {
  const reduce = useReducedMotion()
  return (
    <div ref={ref} className={cn('relative', className)} aria-busy={loading || undefined}>
      <motion.div
        inert={loading || undefined}
        initial={false}
        animate={loading ? { filter: 'blur(5px) saturate(0.6)', opacity: 0.7, scale: 0.99 } : { filter: 'blur(0px) saturate(1)', opacity: 1, scale: 1 }}
        transition={reduce ? { duration: 0 } : { duration: loading ? 0.35 : 0.6, ease: EASE }}
      >
        {children}
      </motion.div>
      <AnimatePresence>
        {loading && (
          <motion.div
            key="ice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 1.015, filter: 'blur(6px)', transition: { duration: 0.55, ease: EASE } }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <GlassSurface material={{ base: 'frosted', frost: 18, tint: [0.88, 0.91, 0.94, 0.58], refraction: 12, rim: 0.9 }} radius={radius} className="glass-ice size-full overflow-hidden" />
          </motion.div>
        )}
      </AnimatePresence>
      {loading && <span className="sr-only" role="status">{loadingLabel}</span>}
    </div>
  )
}

/** A frosted placeholder block (line, avatar, card) with soft light passing through while you wait. */
export function ThawBlock({ className, radius = 12 }: { className?: string; radius?: number | 'pill' }) {
  return <GlassSurface aria-hidden="true" material={{ base: 'frosted', frost: 14, tint: [0.84, 0.88, 0.92, 0.62] }} radius={radius} className={cn('glass-ice block h-4 overflow-hidden', className)} />
}
