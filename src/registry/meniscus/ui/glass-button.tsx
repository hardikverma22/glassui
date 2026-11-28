'use client'
import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cn } from '../lib/utils'
import { GlassSurface } from './glass-surface'
import type { MaterialProp } from '../lib/glass/materials'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type GlassButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'clear' | 'tinted' | 'dark' | 'frosted'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  /** Shows a liquid spinner, sets aria-busy and blocks clicks. */
  loading?: boolean
  /** Render as your own element (a link). */
  asChild?: boolean
  /** Colour for the tinted variant. */
  tint?: string
}

const materialFor: Record<NonNullable<GlassButtonProps['variant']>, MaterialProp> = {
  clear: { base: 'clear', tint: [1, 1, 1, 0.9], refraction: 6 },
  frosted: 'frosted',
  tinted: { base: 'tinted', tint: [0.15, 0.38, 0.54, 0.88], specular: 0.8, rim: 0.95 },
  dark: { base: 'dark', tint: [0.11, 0.15, 0.19, 0.84], specular: 0.6, rim: 0.75 },
}

const sizes = {
  sm: 'h-9 gap-1.5 px-4 text-[13px]',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-13 gap-2.5 px-7 text-[15px]',
  icon: 'size-11',
}

/**
 * A button made of glass. Pressing it swells the glass into a lens and the label leans in with it.
 * Variants for every surface, a loading state with a liquid spinner, and asChild for links.
 */
export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(function GlassButton(
  { variant = 'clear', size = 'md', loading = false, asChild, tint, className, children, disabled, onClick, ...props },
  ref,
) {
  const Comp = (asChild ? Slot : 'button') as React.ElementType
  const light = variant === 'tinted' || variant === 'dark'
  return (
    <GlassSurface {...slot}
      interactive
      radius="pill"
      material={materialFor[variant]}
      pressMaterial={variant === 'clear' ? { tint: [1, 1, 1, 0.04], refraction: 28, magnify: 1.08 } : undefined}
      tint={tint}
      adaptive={!light}
      className={cn(
        'group/btn inline-flex select-none items-center justify-center whitespace-nowrap font-semibold tracking-[-0.005em] transition-[color,opacity] duration-200',
        'disabled:pointer-events-none disabled:opacity-45 aria-busy:cursor-progress [&_svg]:size-[1.15em] [&_svg]:shrink-0',
        light ? 'text-white' : 'text-[var(--mn-ink)]',
        sizes[size],
        className,
      )}
    >
      <Comp
        ref={ref}
        type={asChild ? undefined : (props.type ?? 'button')}
        disabled={asChild ? undefined : disabled || loading}
        aria-busy={loading || undefined}
        onClick={loading ? (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault() : onClick}
        {...props}
      >
        {/* Light through coloured glass: a soft highlight up top and a glow gathering at the bottom edge. */}
        {light && <span aria-hidden="true" className="mn-btn-sheen" />}
        {loading && (
          <span aria-hidden="true" className="relative inline-flex size-4">
            <span className="absolute inset-0 rounded-full border-2 border-current opacity-20" />
            <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-current [animation-duration:900ms] motion-reduce:animate-none" />
          </span>
        )}
        <Slottable>
          {asChild ? children : <span className="inline-flex items-center gap-[inherit] transition-transform duration-300 ease-out group-active/btn:scale-[1.02] motion-reduce:transition-none">{children}</span>}
        </Slottable>
      </Comp>
    </GlassSurface>
  )
})
