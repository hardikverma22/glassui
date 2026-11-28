'use client'
import * as React from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { GlassButton, type GlassButtonProps } from '@/registry/glassui'
import { cn } from '@/registry/glassui/lib/utils'

const SPRING = { type: 'spring', bounce: 0.3, visualDuration: 0.38 } as const

/**
 * A Glass Button that copies text. Whatever it shows stays put; only the small chip at the end
 * changes: "Copy" leaves upward out of a blur and a drawn check with "Copied" rises in, the chip
 * warming to green. The chip has a fixed width, so nothing around it moves.
 */
export function CopyButton({ text, children, chipClassName, className, copyLabel = 'Copy', copiedLabel = 'Copied', announce = 'Copied to clipboard', ...props }: Omit<GlassButtonProps, 'onClick' | 'onAction'> & { text: string; chipClassName?: string; copyLabel?: string; copiedLabel?: string; announce?: string }) {
  const reduce = useReducedMotion()
  const [copied, setCopied] = React.useState(false)
  // On dark or coloured glass the chip uses light colours.
  const onColour = props.variant === 'dark' || props.variant === 'tinted'
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = async () => {
    try { await navigator.clipboard?.writeText(text) } catch { /* the chip still confirms; the text is on screen */ }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }
  return (
    <>
    <GlassButton className={className} onClick={copy} {...props}>
      {children}
      <motion.span
        className={cn('relative ml-1 inline-grid h-6 w-[5.25rem] place-items-center overflow-hidden rounded-full text-xs font-semibold', chipClassName)}
        initial={false}
        animate={onColour
          ? { backgroundColor: copied ? 'rgba(143,224,189,0.22)' : 'rgba(255,255,255,0.12)', color: copied ? '#9fe8c6' : '#ffffff' }
          : { backgroundColor: copied ? 'rgba(47,143,106,0.16)' : 'rgba(31,42,51,0.08)', color: copied ? '#1f6b4f' : '#1f2a33' }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? 'copied' : 'copy'}
            className="col-start-1 row-start-1 inline-flex items-center gap-1"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }}
            transition={reduce ? { duration: 0 } : SPRING}
          >
            {copied ? (
              <>
                <svg viewBox="0 0 24 24" className="!size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.32, delay: 0.08, ease: [0.65, 0, 0.35, 1] }} />
                </svg>
                {copiedLabel}
              </>
            ) : copyLabel}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </GlassButton>
    {/* Outside the button, so the announcement never changes the button's name. */}
    <span className="sr-only" aria-live="polite">{copied ? announce : ''}</span>
    </>
  )
}
