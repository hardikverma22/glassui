'use client'
import * as React from 'react'
import { createPortal } from 'react-dom'
import * as SelectPrimitive from '@radix-ui/react-select'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, setSpringConfig, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import type { MaterialProp } from '../lib/glass/materials'
import { GlassSurface, type GlassHandle } from './glass-surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type GlassSelectOption = { value: string; label: React.ReactNode; icon?: React.ReactNode; disabled?: boolean }

export type GlassSelectProps = {
  options: GlassSelectOption[]
  /** Visible label above the field. Give `aria-label` instead when there is none. */
  label?: React.ReactNode
  'aria-label'?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  /** Submitted with a form under this name. */
  name?: string
  required?: boolean
  /** Distance between the field and the list, px. Default 12. */
  sideOffset?: number
  className?: string
}

// Trigger and list are drawn with the same glass, so they read as one body.
const GLASS: MaterialProp = { base: 'frosted', tint: [1, 1, 1, 0.42], frost: 8, refraction: 18, rim: 0.95, specular: 0.7 }
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/**
 * A select whose list swells out of its field as one body of glass: it grows from the field's
 * edge, holds on by a neck that thins and snaps as the list settles a little apart, and closes by
 * the same motion played backwards. Radix Select underneath: keyboard, typeahead, focus and ARIA.
 */
export function GlassSelect({
  options, label, 'aria-label': ariaLabel, value: valueProp, defaultValue, onValueChange, placeholder = 'Select…',
  disabled, name, required, sideOffset = 12, className,
}: GlassSelectProps) {
  const reduce = useReducedMotion()
  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(defaultValue)
  const value = controlled ? valueProp : inner
  const selected = options.find((o) => o.value === value)
  const [open, setOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const id = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<GlassHandle | null>(null)
  const st = React.useRef({
    p: createSpring(0, { omega: 14, zeta: 0.82 }),
    T: null as DOMRect | null,
    F: null as DOMRect | null,
    radius: 22,
    open: false,
  })

  const wake = useTicker((dt) => {
    const s = st.current
    // Track the field and (while it exists) the list: the page may scroll, the list may flip sides.
    if (triggerRef.current?.isConnected) { const r = triggerRef.current.getBoundingClientRect(); if (r.width > 1) s.T = r }
    // Only a list that is on the page counts: while Radix unmounts it, it measures as an empty box
    // at the top-left corner, and the closing glass would fly in from there.
    const list = contentRef.current
    if (list?.isConnected) {
      const r = list.getBoundingClientRect()
      if (r.width > 1 && r.height > 1) {
        s.F = r
        s.radius = parseFloat(getComputedStyle(list).borderTopLeftRadius) || 22
      }
    }
    const c = copyRef.current
    if (c && s.T) { c.style.left = `${s.T.left}px`; c.style.top = `${s.T.top}px`; c.style.width = `${s.T.width}px`; c.style.height = `${s.T.height}px` }
    let moving = false
    if (getCapabilities().reducedMotion) snapSpring(s.p)
    else moving = stepSpring(s.p, dt)
    glass.current?.invalidate()
    if (!s.open && s.p.x < 0.01 && !moving) { snapSpring(s.p, 0); setMounted(false); return false }
    return moving || (s.open && s.p.x < 0.999) || s.open
  })

  const onOpenChange = (v: boolean) => {
    setOpen(v)
    const s = st.current
    s.open = v
    // Closing runs quicker than opening and never bounces, so dismissing never feels like waiting.
    setSpringConfig(s.p, v ? { omega: 14, zeta: 0.82 } : { omega: 20, zeta: 1 })
    if (v) { setMounted(true); s.F = null; s.p.target = 1 } else s.p.target = 0
    wake()
  }

  const shape = React.useCallback(() => {
    const s = st.current
    const T = s.T
    if (!T) return null
    const trig = { cx: T.left + T.width / 2, cy: T.top + T.height / 2, hx: T.width / 2, hy: T.height / 2, r: T.height / 2 }
    const F = s.F
    const p = clamp(s.p.x, 0, 1.04)
    if (!F || p < 0.002) return trig
    const below = F.top >= T.top
    // The list grows out of the field's edge: narrow and flat at first, then to its full size.
    const hx = lerp(T.width * 0.24, F.width / 2, p)
    const hy = Math.max(4, lerp(5, F.height / 2, p))
    const edge = below ? lerp(T.bottom - 10, F.top, p) : lerp(T.top + 10, F.bottom, p)
    const cy = below ? edge + hy : edge - hy
    const cx = lerp(trig.cx, F.left + F.width / 2, p)
    // The neck: a soft bridge to the field that thins and lets go as the list settles apart.
    const k = 34 * (1 - smooth(0.42, 0.86, p))
    return { cx, cy, hx, hy, r: Math.min(hx, hy, lerp(T.height / 2, s.radius, p)), blob: { ...trig, k: Math.max(k, 0.01) } }
  }, [])

  const pick = (v: string) => { if (!controlled) setInner(v); onValueChange?.(v) }
  // Opened with a pointer: hand focus back without a focus ring (keyboard users still get one).
  const byPointer = React.useRef(false)
  const copyRef = React.useRef<HTMLDivElement | null>(null)

  // The field's label and chevron. While open, a copy sits above the merged glass (which covers
  // the real field), so the label never disappears.
  const field = (copy: boolean) => (
    <>
    <span {...(copy ? {} : { id: `${id}-value` })} className="relative min-w-0 flex-1 overflow-hidden text-left">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={selected?.value ?? '__placeholder'}
          className={cn('flex items-center gap-2 truncate [&_svg]:size-4', !selected && 'text-[var(--glass-ink-muted)]')}
          initial={reduce ? false : { opacity: 0, filter: 'blur(6px)', y: 6 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, filter: 'blur(6px)', y: -6, transition: { duration: 0.16 } }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        >
          {selected?.icon}
          {selected ? selected.label : placeholder}
        </motion.span>
      </AnimatePresence>
    </span>
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0 opacity-60"
      animate={{ rotate: open ? 180 : 0 }}
      transition={{ type: 'spring', bounce: 0.3, visualDuration: 0.3 }}
    >
      <path d="m6 9 6 6 6-6" />
    </motion.svg>
    </>
  )

  return (
    <div className={cn('grid w-64 gap-2', className)}>
      {label && <span id={`${id}-label`} className="text-sm font-medium text-[var(--glass-ink,#1f2a33)]">{label}</span>}
      <SelectPrimitive.Root value={value} onValueChange={pick} open={open} onOpenChange={onOpenChange} disabled={disabled} name={name} required={required}>
        <SelectPrimitive.Trigger {...slot} aria-label={ariaLabel} aria-labelledby={label ? `${id}-label ${id}-value` : undefined}>
          <GlassSurface
            {...slot}
            interactive
            adaptive
            radius="pill"
            material={GLASS}
            // While open, the merged glass below draws the field; hide its own so it is drawn once.
            className={cn(
              'flex h-12 w-full select-none items-center justify-between gap-3 pl-5 pr-4 text-[15px] font-medium text-[var(--glass-ink)] outline-none',
              // The hand-off between the field's own glass and the merged glass is instant (no fade, no blink).
              'disabled:cursor-not-allowed disabled:opacity-45 [&>canvas]:!transition-none',
              mounted && '[&>canvas]:!opacity-0',
            )}
          >
            <button ref={triggerRef} type="button" onPointerDown={() => { byPointer.current = true }} onKeyDown={() => { byPointer.current = false }}>
              {field(false)}
            </button>
          </GlassSurface>
        </SelectPrimitive.Trigger>

        {mounted && typeof document !== 'undefined' && createPortal(
          <GlassSurface layout="viewport" shape={shape} glassRef={glass} material={GLASS} adaptive className="pointer-events-none fixed inset-0 z-[100]">
            <div ref={copyRef} aria-hidden="true" className="fixed flex items-center justify-between gap-3 pl-5 pr-4 text-[15px] font-medium text-[var(--glass-ink)]">{field(true)}</div>
          </GlassSurface>,
          document.body,
        )}

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            ref={contentRef}
            position="popper"
            sideOffset={sideOffset}
            collisionPadding={12}
            onCloseAutoFocus={(e) => {
              if (!byPointer.current) return
              e.preventDefault()
              triggerRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
            }}
            data-glass-skip=""
            className="glass-select-panel z-[101] w-[var(--radix-select-trigger-width)] rounded-[22px] p-1.5 text-[15px] text-[var(--glass-ink,#1f2a33)] outline-none"
          >
            <SelectPrimitive.Viewport className="max-h-72">
              {options.map((o, i) => (
                <SelectPrimitive.Item
                  key={o.value}
                  value={o.value}
                  disabled={o.disabled}
                  style={{ animationDelay: reduce ? undefined : `${110 + i * 28}ms` }}
                  className={cn(
                    'glass-select-item relative flex h-10 cursor-pointer select-none items-center gap-2.5 rounded-2xl pl-3.5 pr-9 font-medium outline-none transition-colors duration-150',
                    'data-[highlighted]:bg-[rgb(31_42_51/0.08)] data-[state=checked]:font-semibold data-[disabled]:cursor-not-allowed data-[disabled]:text-[var(--glass-ink-muted)] data-[disabled]:font-normal [&_svg]:size-4',
                  )}
                >
                  {o.icon}
                  <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute right-3 grid place-items-center">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  )
}
