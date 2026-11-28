'use client'
import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { cn } from '../lib/utils'
import { GlassSurface, type GlassHandle } from './glass-surface'
import { parseColor, type Material, type MaterialProp } from '../lib/glass/materials'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

type Variant = 'clear' | 'tinted' | 'dark' | 'frosted'
type ActionState = 'idle' | 'pending' | 'success'

export type GlassButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'> & {
  variant?: Variant
  size?: 'sm' | 'md' | 'lg' | 'icon'
  /** Shows a spinner, sets aria-busy and blocks clicks. For async work prefer `onAction`. */
  loading?: boolean
  /** Render as your own element (a link). */
  asChild?: boolean
  /** Colour for the tinted variant. */
  tint?: string
  /**
   * Run an async action. While its promise is pending the label morphs to `pendingLabel` with a
   * spinner; on success it morphs to `successLabel` with a check and the glass swells once.
   */
  onAction?: () => unknown
  pendingLabel?: React.ReactNode
  successLabel?: React.ReactNode
  /** Called when `onAction` throws or rejects; the button returns to idle. */
  onActionError?: (error: unknown) => void
  /** Milliseconds before a success returns to idle. 0 keeps it. Default 1800. */
  resetAfter?: number
}

// At rest the coloured variants are solid: little bend at the rim, so no bright edges at the ends.
// Pressed, every variant melts into a clear lens that magnifies what is behind it.
const rest: Record<Variant, MaterialProp> = {
  clear: { base: 'clear', tint: [1, 1, 1, 0.3], refraction: 14, rim: 0.95, specular: 0.75 },
  frosted: 'frosted',
  // Coloured glass: translucent enough that the backdrop shows through and bends at the rim, deep
  // enough that white text keeps 4.5:1; a thin bright rim and a soft top highlight sell the glass.
  tinted: { base: 'tinted', tint: [0.11, 0.32, 0.48, 0.8], frost: 3, refraction: 11, bevel: 10, rim: 0.9, specular: 0.75, chroma: 0, magnify: 1.02, shadow: 0.2, shadowBlur: 16, shadowY: 6 },
  dark: { base: 'dark', tint: [0.08, 0.1, 0.13, 0.8], frost: 3, refraction: 11, bevel: 10, rim: 0.8, specular: 0.65, chroma: 0, magnify: 1.02, shadow: 0.22, shadowBlur: 16, shadowY: 6 },
}
const lens: Record<Variant, Partial<Material>> = {
  clear: { tint: [1, 1, 1, 0.04], refraction: 28, magnify: 1.08, frost: 0 },
  frosted: { tint: [1, 1, 1, 0.1], refraction: 26, magnify: 1.08, frost: 1 },
  tinted: { tint: [0.11, 0.32, 0.48, 0.62], refraction: 26, magnify: 1.08, frost: 0.5, rim: 0.9, specular: 0.8, chroma: 0.1 },
  dark: { tint: [0.1, 0.13, 0.17, 0.62], refraction: 26, magnify: 1.08, frost: 0.5, rim: 0.85, specular: 0.7, chroma: 0.1 },
}

const sizes = {
  sm: 'h-9 gap-1.5 px-4 text-[13px]',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-13 gap-2.5 px-7 text-[15px]',
  icon: 'size-11',
}

const LABEL = { type: 'spring', bounce: 0.35, visualDuration: 0.3 } as const
const WIDTH = { type: 'spring', bounce: 0.18, visualDuration: 0.42 } as const
const MORPH = { duration: 0.24, ease: [0.22, 1, 0.36, 1] } as const

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="animate-spin [animation-duration:800ms] motion-reduce:animate-none" fill="none" strokeWidth="2.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" opacity="0.25" />
      <path d="M20.5 12a8.5 8.5 0 0 0-8.5-8.5" stroke="currentColor" />
    </svg>
  )
}
function Check({ reduce }: { reduce: boolean | null }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.32, delay: 0.1, ease: [0.65, 0, 0.35, 1] }} />
    </svg>
  )
}

/**
 * A button made of glass. Solid at rest; press it and the body swells into a clear lens that
 * magnifies what is behind it, with the label riding the swell. Give it `onAction` and it carries
 * the whole async flow: the label morphs to pending and done, the width flows to fit, and the glass
 * swells once when the work lands.
 */
export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(function GlassButton(
  { variant = 'clear', size = 'md', loading = false, asChild, tint, className, children, disabled, onClick, onAction, pendingLabel, successLabel, onActionError, resetAfter = 1800, onPointerDown, onPointerUp, onPointerLeave, onPointerCancel, ...props },
  ref,
) {
  const reduce = useReducedMotion()
  const Comp = (asChild ? Slot : 'button') as React.ElementType
  const light = variant === 'tinted' || variant === 'dark'
  const glass = React.useRef<GlassHandle | null>(null)
  const [pressed, setPressed] = React.useState(false)
  const [action, setAction] = React.useState<ActionState>('idle')
  const state: ActionState = loading ? 'pending' : action
  const busy = state !== 'idle'
  const run = React.useRef(0)
  // A custom tint keeps its own colour while pressed (the lens clears, it does not turn blue).
  const pressFor = React.useMemo<Partial<Material>>(() => {
    const rgb = tint && light ? parseColor(tint) : null
    return rgb ? { ...lens[variant], tint: [rgb[0], rgb[1], rgb[2], 0.62] } : lens[variant]
  }, [tint, light, variant])

  React.useEffect(() => {
    if (action !== 'success') return
    glass.current?.pulse(240)
    if (!resetAfter) return
    const id = window.setTimeout(() => setAction('idle'), resetAfter)
    return () => window.clearTimeout(id)
  }, [action, resetAfter])

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (busy) { e.preventDefault(); return }
    onClick?.(e)
    if (!onAction || e.defaultPrevented) return
    const id = ++run.current
    let result: unknown
    try { result = onAction() } catch (err) { onActionError?.(err); return }
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      setAction('pending')
      ;(result as Promise<unknown>).then(
        () => { if (run.current === id) setAction('success') },
        (err) => { if (run.current === id) { setAction('idle'); onActionError?.(err) } },
      )
    } else setAction('success')
  }

  // The label's natural width, so the body can flow to fit when the label changes.
  const measureRef = React.useRef<HTMLSpanElement | null>(null)
  const [width, setWidth] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    const el = measureRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const content = state === 'pending'
    ? <><Spinner /><span>{pendingLabel ?? children}</span></>
    : state === 'success'
      ? <><span>{successLabel ?? children}</span><Check reduce={reduce} /></>
      : children
  const live = state === 'pending' ? pendingLabel : state === 'success' ? successLabel : null

  return (
    <>
    <GlassSurface {...slot}
      glassRef={glass}
      interactive
      radius="pill"
      material={rest[variant]}
      pressMaterial={pressFor}
      tint={tint}
      adaptive={!light}
      onPointerDown={(e: React.PointerEvent<HTMLElement>) => { if (!busy) setPressed(true); onPointerDown?.(e as React.PointerEvent<HTMLButtonElement>) }}
      onPointerUp={(e: React.PointerEvent<HTMLElement>) => { setPressed(false); onPointerUp?.(e as React.PointerEvent<HTMLButtonElement>) }}
      onPointerLeave={(e: React.PointerEvent<HTMLElement>) => { setPressed(false); onPointerLeave?.(e as React.PointerEvent<HTMLButtonElement>) }}
      onPointerCancel={(e: React.PointerEvent<HTMLElement>) => { setPressed(false); onPointerCancel?.(e as React.PointerEvent<HTMLButtonElement>) }}
      className={cn(
        'group/btn inline-flex select-none items-center justify-center whitespace-nowrap font-semibold tracking-[-0.005em] transition-[color,opacity] duration-200',
        'disabled:pointer-events-none disabled:opacity-45 aria-busy:cursor-progress aria-disabled:cursor-default [&_svg]:size-[1.15em] [&_svg]:shrink-0',
        light ? 'text-white' : 'text-[var(--glass-ink)]',
        sizes[size],
        className,
      )}
    >
      <Comp
        ref={ref}
        type={asChild ? undefined : (props.type ?? 'button')}
        disabled={asChild ? undefined : disabled}
        aria-busy={state === 'pending' || undefined}
        aria-disabled={busy || undefined}
        onClick={handleClick}
        {...props}
      >
        <Slottable>
          {asChild ? children : (
            <motion.span
              className="inline-flex items-center justify-center gap-[inherit]"
              initial={false}
              animate={width == null ? undefined : { width }}
              transition={reduce ? { duration: 0 } : WIDTH}
              onUpdate={() => glass.current?.invalidate()}
            >
              <motion.span
                ref={measureRef}
                className="relative inline-flex w-max items-center justify-center gap-[inherit]"
                animate={{ scale: pressed && !reduce ? 1.06 : 1 }}
                transition={LABEL}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={state}
                    className="inline-flex items-center gap-1.5"
                    initial={reduce ? false : { opacity: 0, filter: 'blur(6px)', scale: 0.9 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                    exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, filter: 'blur(6px)', scale: 0.9, transition: { duration: 0.16 } }}
                    transition={MORPH}
                  >
                    {content}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            </motion.span>
          )}
        </Slottable>
      </Comp>
    </GlassSurface>
    {/* Outside the button so it is announced without changing the button's name. */}
    {(onAction || loading) && <span role="status" className="sr-only">{live}</span>}
    </>
  )
})
