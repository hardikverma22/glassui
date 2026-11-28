'use client'
import * as React from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '../lib/utils'
import { GlassSurface } from './glass-surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type BubbleCheckboxProps = Omit<React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>, 'asChild'> & {
  /** Fill colour when checked. */
  color?: string
  /** Size in px. Default 22. */
  size?: number
}

const FILL = { type: 'spring', bounce: 0.25, visualDuration: 0.32 } as const
const PRESS = { type: 'spring', bounce: 0.4, visualDuration: 0.25 } as const

/**
 * A glass bubble you press in. Checking floods it with colour from the centre on a spring while the
 * mark draws itself; unchecking drains it. Supports the mixed state. Radix Checkbox underneath.
 */
export const BubbleCheckbox = React.forwardRef<HTMLButtonElement, BubbleCheckboxProps>(function BubbleCheckbox(
  { className, color = 'var(--glass-accent)', size = 22, checked, defaultChecked, onCheckedChange, style, disabled, ...props },
  ref,
) {
  const reduce = useReducedMotion()
  const controlled = checked !== undefined
  const [inner, setInner] = React.useState<CheckboxPrimitive.CheckedState>(defaultChecked ?? false)
  const state = controlled ? checked! : inner
  const on = state !== false
  const mixed = state === 'indeterminate'
  const t = reduce ? { duration: 0 } : undefined

  return (
    <CheckboxPrimitive.Root
      {...slot}
      ref={ref}
      checked={state}
      disabled={disabled}
      onCheckedChange={(v) => { if (!controlled) setInner(v); onCheckedChange?.(v) }}
      {...props}
    >
      <motion.button
        type="button"
        whileTap={disabled || reduce ? undefined : { scale: 0.86 }}
        transition={PRESS}
        className={cn('group relative inline-grid shrink-0 cursor-pointer place-items-center rounded-[7px] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-[var(--glass-focus)] disabled:cursor-not-allowed disabled:opacity-50', className)}
        style={{ width: size, height: size, ...style }}
        data-slot="bubble-checkbox"
      >
        <GlassSurface aria-hidden="true" radius={7} pad={10} material={{ base: 'clear', chroma: 0, bevel: 6, refraction: 8, magnify: 1.12, tint: [1, 1, 1, 0.35], shadow: 0.08, shadowBlur: 4, shadowY: 1 }} className="pointer-events-none absolute inset-0" />
        {/* Unchecked rim, fades as the colour floods in. */}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: on ? 0 : 1 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1.5px_rgb(31_42_51/0.5)] group-hover:shadow-[inset_0_0_0_1.5px_rgb(31_42_51/0.75)]"
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]">
          <motion.span
            initial={false}
            animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }}
            transition={t ?? (on ? FILL : { duration: 0.16, ease: [0.4, 0, 1, 1] })}
            className="absolute left-1/2 top-1/2 size-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: color }}
          />
          {/* Glass sheen over the colour keeps it reading as liquid behind glass. */}
          <motion.span initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.2 }} className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_70%_at_30%_10%,rgb(255_255_255/0.5),transparent_55%)] shadow-[inset_0_-1.5px_3px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.5)]" />
        </span>
        <CheckboxPrimitive.Indicator forceMount className="relative z-10 grid place-items-center">
          <svg aria-hidden="true" width={size * 0.62} height={size * 0.62} viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <motion.path
              d="M3 7.4 5.8 10 11 4"
              initial={false}
              animate={{ pathLength: on && !mixed ? 1 : 0, opacity: on && !mixed ? 1 : 0 }}
              transition={t ?? (on ? { pathLength: { duration: 0.28, delay: 0.08, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.01, delay: 0.08 } } : { duration: 0.12 })}
            />
            <motion.path
              d="M3.5 7h7"
              initial={false}
              animate={{ pathLength: mixed ? 1 : 0, opacity: mixed ? 1 : 0 }}
              transition={t ?? { duration: 0.22, delay: mixed ? 0.06 : 0, ease: [0.65, 0, 0.35, 1] }}
            />
          </svg>
        </CheckboxPrimitive.Indicator>
      </motion.button>
    </CheckboxPrimitive.Root>
  )
})
