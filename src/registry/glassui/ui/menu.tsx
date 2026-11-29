'use client'
import * as React from 'react'
import { createPortal } from 'react-dom'
import * as MenuPrimitive from '@radix-ui/react-dropdown-menu'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, setSpringConfig, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import type { MaterialProp } from '../lib/glass/materials'
import { Surface, type SurfaceHandle } from './surface'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type MenuAction = {
  type?: 'item'
  label: React.ReactNode
  /** A second, quieter line under the label (a status, a path, a count). The row grows to fit. */
  description?: React.ReactNode
  icon?: React.ReactNode
  /** Shown at the end of the row, e.g. "⌘D". Purely a hint: wire the shortcut yourself. */
  shortcut?: string
  onSelect?: () => void
  /** Red label, for actions that delete or can't be undone. */
  destructive?: boolean
  disabled?: boolean
  /** Makes the row a checkable item (role menuitemcheckbox) with a check when true. */
  checked?: boolean
  /** Ask before running: the first press turns the row into this question, the second runs it. Use for destructive actions. */
  confirm?: React.ReactNode
}
export type MenuItem = MenuAction | { type: 'separator' } | { type: 'label'; label: React.ReactNode }

export type MenuProps = {
  items: MenuItem[]
  /** What the button shows: a label, an icon, or both. */
  children: React.ReactNode
  /** Required when the button shows only an icon. */
  'aria-label'?: string
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  /** Classes for the button. */
  className?: string
  /** Classes for the menu panel (width, for example). */
  menuClassName?: string
}

const GLASS: MaterialProp = { base: 'frosted', tint: [1, 1, 1, 0.46], frost: 9, refraction: 18, rim: 0.95, specular: 0.7 }

// Opening: width leads and height follows a beat behind, each with one soft overshoot, so the
// button visibly becomes the menu. Closing is quicker and never bounces: height folds first.
const OPEN_W = { omega: 17, zeta: 0.74 }
const OPEN_H = { omega: 14, zeta: 0.78 }
const CLOSE_W = { omega: 24, zeta: 1 }
const CLOSE_H = { omega: 28, zeta: 1 }

/**
 * A button whose glass grows into its menu. The button doesn't open a separate panel: its own
 * body stretches out to become the list, keeping the corner nearest the button pinned, and
 * shrinks back into the button when the menu closes. Radix Dropdown Menu underneath: arrow
 * keys, typeahead, Escape, focus return and ARIA.
 */
export function Menu({
  items, children, 'aria-label': ariaLabel, side = 'bottom', align = 'start',
  open: openProp, defaultOpen = false, onOpenChange, disabled, className, menuClassName,
}: MenuProps) {
  const reduce = useReducedMotion()
  const controlled = openProp !== undefined
  const [inner, setInner] = React.useState(defaultOpen)
  const open = controlled ? openProp : inner
  const [mounted, setMounted] = React.useState(open)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const copyRef = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<SurfaceHandle | null>(null)
  const byPointer = React.useRef(false)
  // The menu opens over the button (the button becomes the menu), so it is offset back by the
  // button's own height.
  const [cover, setCover] = React.useState(44)
  // The row waiting for a second press to confirm, if any. Cleared whenever the menu closes.
  const [armed, setArmed] = React.useState<number | null>(null)
  // Opening mounts the panel; closing clears the armed row (adjusted during render, not in an effect).
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) { setWasOpen(open); if (!open) setArmed(null) }
  if (open && !mounted) setMounted(true)
  // Follow the button's height (it can change with its label or font size).
  React.useEffect(() => {
    const t = triggerRef.current
    if (!t || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setCover(t.offsetHeight))
    ro.observe(t)
    return () => ro.disconnect()
  }, [])
  const st = React.useRef({
    w: createSpring(0, OPEN_W),
    h: createSpring(0, OPEN_H),
    T: null as DOMRect | null,
    F: null as DOMRect | null,
    radius: 22,
    open: false,
  })

  const wake = useTicker((dt) => {
    const s = st.current
    // Track the button and (while it exists) the menu: the page may scroll, the menu may flip.
    if (triggerRef.current?.isConnected) { const r = triggerRef.current.getBoundingClientRect(); if (r.width > 1) s.T = r }
    // While Radix unmounts the menu it measures as an empty box in the corner; ignore that.
    const list = contentRef.current
    if (list?.isConnected) {
      const r = list.getBoundingClientRect()
      if (r.width > 1 && r.height > 1) { s.F = r; s.radius = parseFloat(getComputedStyle(list).borderTopLeftRadius) || 22 }
    }
    // The button's own label sits above the glass and fades as the body becomes the menu.
    const c = copyRef.current
    if (c && s.T) {
      c.style.left = `${s.T.left}px`; c.style.top = `${s.T.top}px`; c.style.width = `${s.T.width}px`; c.style.height = `${s.T.height}px`
      const p = clamp(Math.max(s.w.x, s.h.x), 0, 1)
      c.style.opacity = String(clamp(1 - p * 3, 0, 1))
      c.style.filter = p > 0.01 && p < 0.34 ? `blur(${(p * 9).toFixed(2)}px)` : ''
    }
    let moving = false
    if (getCapabilities().reducedMotion) { snapSpring(s.w); snapSpring(s.h) }
    else { if (stepSpring(s.w, dt)) moving = true; if (stepSpring(s.h, dt)) moving = true }
    glass.current?.invalidate()
    if (!s.open && s.w.x < 0.01 && s.h.x < 0.01 && !moving) {
      snapSpring(s.w, 0); snapSpring(s.h, 0)
      setMounted(false)
      return false
    }
    return moving || s.open
  })

  const sync = React.useCallback((v: boolean) => {
    const s = st.current
    if (s.open === v) return
    s.open = v
    setSpringConfig(s.w, v ? OPEN_W : CLOSE_W)
    setSpringConfig(s.h, v ? OPEN_H : CLOSE_H)
    if (v) s.F = null
    s.w.target = v ? 1 : 0
    s.h.target = v ? 1 : 0
    wake()
  }, [wake])
  React.useEffect(() => { sync(open) }, [open, sync])

  const setOpen = (v: boolean) => {
    if (!controlled) setInner(v)
    onOpenChange?.(v)
  }

  const shape = React.useCallback(() => {
    const s = st.current
    const T = s.T
    if (!T) return null
    const pill = { cx: T.left + T.width / 2, cy: T.top + T.height / 2, hx: T.width / 2, hy: T.height / 2, r: T.height / 2 }
    const F = s.F
    const pw = clamp(s.w.x, 0, 1.06)
    const ph = clamp(s.h.x, 0, 1.06)
    if (!F || Math.max(pw, ph) < 0.002) return pill
    // Each edge travels from the button's edge to the menu's, so the edges the two share stay
    // put: a menu aligned to the button's left grows rightwards and down from that corner.
    const left = lerp(T.left, F.left, pw)
    const right = lerp(T.right, F.right, pw)
    const top = lerp(T.top, F.top, ph)
    const bottom = lerp(T.bottom, F.bottom, ph)
    const hx = Math.max(4, (right - left) / 2)
    const hy = Math.max(4, (bottom - top) / 2)
    const r = Math.min(hx, hy, lerp(T.height / 2, s.radius, Math.min(pw, ph)))
    return { cx: (left + right) / 2, cy: (top + bottom) / 2, hx, hy, r }
  }, [])

  let row = 0
  return (
    <MenuPrimitive.Root open={open} onOpenChange={setOpen} modal={false}>
      <MenuPrimitive.Trigger {...slot} disabled={disabled}>
        <Surface
          {...slot}
          interactive
          adaptive
          radius="pill"
          material={GLASS}
          className={cn(
            'inline-flex h-11 select-none items-center justify-center gap-2 px-5 text-[15px] font-medium text-[var(--glass-ink)] outline-none [&_svg]:size-[18px]',
            'disabled:cursor-not-allowed disabled:opacity-45 [&>canvas]:!transition-none',
            // While open, the glass below draws the button; hide its own so it is drawn once.
            mounted && '[&>canvas]:!opacity-0',
            className,
          )}
        >
          <button
            ref={triggerRef}
            type="button"
            aria-label={ariaLabel}
            // Radix opens on pointer-down; here the menu would then sit under the pointer and the
            // release would pick its first row. So a pointer opens it on click, after the release.
            onPointerDown={(e) => { byPointer.current = true; e.preventDefault() }}
            onClick={(e) => { if (e.detail !== 0) setOpen(!open) }}
            onKeyDown={() => { byPointer.current = false }}
          >
            {children}
          </button>
        </Surface>
      </MenuPrimitive.Trigger>

      {mounted && typeof document !== 'undefined' && createPortal(
        <Surface layout="viewport" shape={shape} glassRef={glass} material={GLASS} adaptive className="pointer-events-none fixed inset-0 z-[100]">
          <div
            ref={copyRef}
            aria-hidden="true"
            className={cn('fixed flex items-center justify-center gap-2 px-5 text-[15px] font-medium text-[var(--glass-ink)] [&_svg]:size-[18px]', className, '!m-0')}
          >
            {children}
          </div>
        </Surface>,
        document.body,
      )}

      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          ref={contentRef}
          side={side}
          align={align}
          sideOffset={-cover}
          collisionPadding={12}
          loop
          onCloseAutoFocus={(e) => {
            if (!byPointer.current) return
            e.preventDefault()
            triggerRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
          }}
          data-glass-skip=""
          className={cn('glass-select-panel z-[101] min-w-[14rem] rounded-[22px] p-1.5 text-[15px] text-[var(--glass-ink,#1f2a33)] outline-none', menuClassName)}
        >
          {/* The row's new question is announced, since its name changes while it has focus. */}
          <span className="sr-only" aria-live="polite">{armed !== null ? (items[armed] as MenuAction).confirm : ''}</span>
          {items.map((it, i) => {
            const delay = reduce ? undefined : `${70 + row++ * 24}ms`
            if (it.type === 'separator') return <MenuPrimitive.Separator key={i} className="glass-select-item mx-3 my-1 h-px bg-[rgb(31_42_51/0.1)]" style={{ animationDelay: delay }} />
            if (it.type === 'label') return <MenuPrimitive.Label key={i} className="glass-select-item px-3.5 pb-1 pt-2 text-xs font-medium text-[var(--glass-ink-muted)]" style={{ animationDelay: delay }}>{it.label}</MenuPrimitive.Label>
            const checkable = it.checked !== undefined
            const Row = (checkable ? MenuPrimitive.CheckboxItem : MenuPrimitive.Item) as typeof MenuPrimitive.CheckboxItem
            return (
              <Row
                key={i}
                disabled={it.disabled}
                {...(checkable ? { checked: it.checked } : {})}
                onSelect={(e) => {
                  if (it.confirm != null && armed !== i) { e.preventDefault(); setArmed(i); return }
                  it.onSelect?.()
                }}
                style={{ animationDelay: delay }}
                className={cn(
                  'glass-select-item relative flex cursor-pointer select-none items-center gap-3 rounded-2xl px-3.5 font-medium outline-none transition-colors duration-150 [&_svg]:size-[18px] [&_svg]:shrink-0',
                  it.description != null && armed !== i ? 'min-h-14 py-2' : 'h-10',
                  'data-[highlighted]:bg-[rgb(31_42_51/0.08)] data-[disabled]:cursor-not-allowed data-[disabled]:font-normal data-[disabled]:text-[var(--glass-ink-muted)] data-[state=checked]:font-semibold',
                  checkable && 'pr-9',
                  it.destructive && 'text-[#b42318] data-[highlighted]:bg-[rgb(180_35_24/0.1)]',
                  armed === i && 'bg-[rgb(180_35_24/0.12)] font-semibold data-[highlighted]:bg-[rgb(180_35_24/0.16)]',
                )}
              >
                {it.icon && <span aria-hidden="true" className="grid w-5 place-items-center opacity-80">{it.icon}</span>}
                <span className="relative flex-1 overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={armed === i ? 'confirm' : 'label'}
                      className="block truncate"
                      initial={reduce ? false : { opacity: 0, y: 8, filter: 'blur(3px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -8, filter: 'blur(3px)', transition: { duration: 0.12 } }}
                      transition={{ type: 'spring', bounce: 0.25, visualDuration: 0.26 }}
                    >
                      {armed === i ? it.confirm : it.label}
                      {armed !== i && it.description != null && <span className="block truncate text-[13px] font-normal text-[var(--glass-ink-muted)]">{it.description}</span>}
                    </motion.span>
                  </AnimatePresence>
                </span>
                {it.shortcut && <kbd className="font-sans text-[13px] font-normal text-[var(--glass-ink-muted)]">{it.shortcut}</kbd>}
                {checkable && (
                  <MenuPrimitive.ItemIndicator className="absolute right-3 grid place-items-center">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="!size-4"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                  </MenuPrimitive.ItemIndicator>
                )}
              </Row>
            )
          })}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  )
}
