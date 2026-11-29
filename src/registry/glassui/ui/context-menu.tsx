'use client'
import * as React from 'react'
import { createPortal } from 'react-dom'
import * as ContextPrimitive from '@radix-ui/react-context-menu'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, setSpringConfig, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import type { MaterialProp } from '../lib/glass/materials'
import { Surface, type SurfaceHandle } from './surface'
import type { MenuAction, MenuItem } from './menu'

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

export type ContextMenuProps = {
  items: MenuItem[]
  /** The element people right-click or long-press. */
  children: React.ReactNode
  /**
   * What lifts out of the page while the menu is open. Default: a copy of `children`. Pass
   * another node (e.g. a larger preview), or false for no lift.
   */
  preview?: React.ReactNode | false
  /** Classes for the wrapper around children. */
  className?: string
  disabled?: boolean
}

const GLASS: MaterialProp = { base: 'frosted', tint: [1, 1, 1, 0.5], frost: 10, refraction: 18, rim: 0.95, specular: 0.7 }
const OPEN = { omega: 17, zeta: 0.8 }
const CLOSE = { omega: 24, zeta: 1 }

/**
 * Right-click (or touch and hold) and the item lifts out of the page while everything behind it
 * blurs; the menu's glass grows out of the exact point you pressed, and folds back into it when
 * you are done. Radix Context Menu underneath: the keyboard's menu key, arrow keys, typeahead.
 */
export function ContextMenu({ items, children, preview, className, disabled }: ContextMenuProps) {
  const reduce = useReducedMotion()
  const [mounted, setMounted] = React.useState(false)
  const [armed, setArmed] = React.useState<number | null>(null)
  // The pressed item's box and corner radius, captured on open, for the lifted copy.
  const [lift, setLift] = React.useState<{ rect: DOMRect; radius: string | undefined } | null>(null)
  const triggerRef = React.useRef<HTMLDivElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const scrimRef = React.useRef<HTMLDivElement | null>(null)
  const liftRef = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<SurfaceHandle | null>(null)
  const st = React.useRef({
    p: createSpring(0, OPEN), // menu growth
    l: createSpring(0, { omega: 16, zeta: 0.85 }), // lift
    o: { x: 0, y: 0 }, // where it was pressed
    T: null as DOMRect | null, // the item
    F: null as DOMRect | null, // the menu
    open: false,
  })

  const wake = useTicker((dt) => {
    const s = st.current
    const list = contentRef.current
    if (list?.isConnected) { const r = list.getBoundingClientRect(); if (r.width > 1 && r.height > 1) s.F = r }
    let moving = false
    if (getCapabilities().reducedMotion) { snapSpring(s.p); snapSpring(s.l) }
    else { if (stepSpring(s.p, dt)) moving = true; if (stepSpring(s.l, dt)) moving = true }
    const l = clamp(s.l.x, 0, 1.05)
    if (scrimRef.current) scrimRef.current.style.opacity = String(clamp(s.l.x, 0, 1))
    const lift = liftRef.current
    if (lift && s.T) {
      lift.style.transform = `translate3d(${s.T.left}px, ${s.T.top}px, 0) scale(${lerp(1, 1.025, l)})`
      lift.style.boxShadow = `0 ${lerp(0, 18, l)}px ${lerp(0, 44, l)}px -${lerp(0, 18, l)}px rgb(20 32 42 / ${lerp(0, 0.45, l)})`
    }
    glass.current?.invalidate()
    if (!s.open && s.p.x < 0.01 && s.l.x < 0.01 && !moving) { snapSpring(s.p, 0); snapSpring(s.l, 0); setMounted(false); return false }
    return moving || s.open
  })

  const onOpenChange = (v: boolean) => {
    const s = st.current
    s.open = v
    if (v) {
      s.T = triggerRef.current?.getBoundingClientRect() ?? null
      const t = triggerRef.current
      setLift(s.T ? { rect: s.T, radius: t ? getComputedStyle(t.firstElementChild ?? t).borderRadius : undefined } : null)
      s.F = null
      setArmed(null)
      setMounted(true)
      setSpringConfig(s.p, OPEN)
      s.p.target = 1
      s.l.target = 1
    } else {
      setSpringConfig(s.p, CLOSE)
      s.p.target = 0
      s.l.target = 0
    }
    wake()
  }

  // The glass grows from a small drop at the press point to the menu, edge by edge.
  const shape = React.useCallback(() => {
    const s = st.current
    const F = s.F
    const p = clamp(s.p.x, 0, 1.05)
    const { x, y } = s.o
    if (!F || p < 0.002) return p < 0.002 ? null : { cx: x, cy: y, hx: 6, hy: 6, r: 6 }
    const left = lerp(x - 6, F.left, p), right = lerp(x + 6, F.right, p)
    const top = lerp(y - 6, F.top, p), bottom = lerp(y + 6, F.bottom, p)
    const hx = Math.max(3, (right - left) / 2), hy = Math.max(3, (bottom - top) / 2)
    return { cx: (left + right) / 2, cy: (top + bottom) / 2, hx, hy, r: Math.min(hx, hy, lerp(6, 22, p)) }
  }, [])

  const showLift = preview !== false
  let row = 0
  return (
    <ContextPrimitive.Root onOpenChange={onOpenChange} modal>
      <ContextPrimitive.Trigger
        {...slot}
        disabled={disabled}
        onContextMenu={(e) => {
          // Keyboard-opened menus have no pointer position: start from the item's centre.
          const r = triggerRef.current?.getBoundingClientRect()
          st.current.o = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 0, y: 0 }
        }}
      >
        <div
          ref={triggerRef}
          // Not every platform turns Shift+F10 or the menu key into a contextmenu event (macOS has
          // neither), so open it here, from the middle of the item.
          onKeyDown={(e) => {
            if (disabled || !(e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) return
            e.preventDefault()
            const r = e.currentTarget.getBoundingClientRect()
            e.currentTarget.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }))
          }}
          className={cn('[-webkit-touch-callout:none]', className)}
        >
          {children}
        </div>
      </ContextPrimitive.Trigger>

      {mounted && typeof document !== 'undefined' && createPortal(
        <>
          {/* Everything behind the lifted item softens and dims. */}
          <div ref={scrimRef} aria-hidden="true" className="glass-context-scrim pointer-events-none fixed inset-0 z-[95] opacity-0" />
          {showLift && lift && (
            <div
              ref={liftRef}
              aria-hidden="true"
              inert
              className="pointer-events-none fixed left-0 top-0 z-[96] origin-center overflow-hidden"
              style={{ width: lift.rect.width, height: lift.rect.height, borderRadius: lift.radius, transform: `translate3d(${lift.rect.left}px, ${lift.rect.top}px, 0)` }}
            >
              {preview ?? children}
            </div>
          )}
          <Surface layout="viewport" shape={shape} glassRef={glass} material={GLASS} adaptive aria-hidden="true" className="pointer-events-none fixed inset-0 z-[97]" />
        </>,
        document.body,
      )}

      <ContextPrimitive.Portal>
        <ContextPrimitive.Content
          ref={contentRef}
          collisionPadding={12}
          loop
          data-glass-skip=""
          className="glass-select-panel z-[98] min-w-[14rem] rounded-[22px] p-1.5 text-[15px] text-[var(--glass-ink,#1f2a33)] outline-none"
        >
          <span className="sr-only" aria-live="polite">{armed !== null ? (items[armed] as MenuAction).confirm : ''}</span>
          {items.map((it, i) => {
            const delay = reduce ? undefined : `${60 + row++ * 22}ms`
            if (it.type === 'separator') return <ContextPrimitive.Separator key={i} className="glass-select-item mx-3 my-1 h-px bg-[rgb(31_42_51/0.1)]" style={{ animationDelay: delay }} />
            if (it.type === 'label') return <ContextPrimitive.Label key={i} className="glass-select-item px-3.5 pb-1 pt-2 text-xs font-medium text-[var(--glass-ink-muted)]" style={{ animationDelay: delay }}>{it.label}</ContextPrimitive.Label>
            return (
              <ContextPrimitive.Item
                key={i}
                disabled={it.disabled}
                onSelect={(e) => {
                  if (it.confirm != null && armed !== i) { e.preventDefault(); setArmed(i); return }
                  it.onSelect?.()
                }}
                style={{ animationDelay: delay }}
                className={cn(
                  'glass-select-item relative flex h-10 cursor-pointer select-none items-center gap-3 rounded-2xl px-3.5 font-medium outline-none transition-colors duration-150 [&_svg]:size-[18px] [&_svg]:shrink-0',
                  'data-[highlighted]:bg-[rgb(31_42_51/0.08)] data-[disabled]:cursor-not-allowed data-[disabled]:font-normal data-[disabled]:text-[var(--glass-ink-muted)]',
                  it.destructive && 'text-[#b42318] data-[highlighted]:bg-[rgb(180_35_24/0.1)]',
                  armed === i && 'bg-[rgb(180_35_24/0.12)] font-semibold',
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
                    </motion.span>
                  </AnimatePresence>
                </span>
                {it.shortcut && <kbd className="font-sans text-[13px] font-normal text-[var(--glass-ink-muted)]">{it.shortcut}</kbd>}
              </ContextPrimitive.Item>
            )
          })}
        </ContextPrimitive.Content>
      </ContextPrimitive.Portal>
    </ContextPrimitive.Root>
  )
}
