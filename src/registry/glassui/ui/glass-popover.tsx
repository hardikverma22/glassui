'use client'
import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { cn } from '../lib/utils'
import { usePour, type Rect } from '../hooks/use-pour'
import { GlassSurface } from './glass-surface'

type Ctx = { open: boolean; triggerRef: React.RefObject<HTMLElement | null> }
const PopCtx = React.createContext<Ctx | null>(null)
const usePop = () => {
  const c = React.useContext(PopCtx)
  if (!c) throw new Error('GlassPopoverTrigger and GlassPopoverContent must be inside <GlassPopover>')
  return c
}

export type GlassPopoverProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (v: boolean) => void; children: React.ReactNode }

/** A small surface that pours out of its button, right where it is. Radix Popover underneath. */
export function GlassPopover({ open, defaultOpen, onOpenChange, children }: GlassPopoverProps) {
  const controlled = open !== undefined
  const [inner, setInner] = React.useState(!!defaultOpen)
  const isOpen = controlled ? !!open : inner
  const triggerRef = React.useRef<HTMLElement | null>(null)
  return (
    <PopCtx.Provider value={{ open: isOpen, triggerRef }}>
      <PopoverPrimitive.Root open={isOpen} onOpenChange={(v) => { if (!controlled) setInner(v); onOpenChange?.(v) }}>{children}</PopoverPrimitive.Root>
    </PopCtx.Provider>
  )
}

export const GlassPopoverTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>>(function GlassPopoverTrigger(props, ref) {
  const c = usePop()
  return <PopoverPrimitive.Trigger ref={(n) => { c.triggerRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }} {...props} />
})

export type GlassPopoverContentProps = Omit<React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>, 'forceMount'>

export const GlassPopoverContent = React.forwardRef<HTMLDivElement, GlassPopoverContentProps>(function GlassPopoverContent(
  { className, children, sideOffset = 12, ...props },
  ref,
) {
  const c = usePop()
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const getOrigin = React.useCallback((): Rect | null => {
    const el = c.triggerRef.current
    if (!el?.isConnected) return null
    const b = el.getBoundingClientRect()
    return { x: b.left, y: b.top, w: b.width, h: b.height, r: Math.min(b.width, b.height) / 2 }
  }, [c.triggerRef])
  const pour = usePour(c.open, getOrigin, panelRef)
  if (!pour.mounted) return null
  return (
    <PopoverPrimitive.Portal forceMount>
      <GlassSurface layout="viewport" shape={pour.shape} glassRef={pour.glass} material={{ base: 'frosted', tint: [1, 1, 1, 0.6] }} adaptive className="pointer-events-none fixed inset-0 z-[100]">
        <PopoverPrimitive.Content
          forceMount
          sideOffset={sideOffset}
          collisionPadding={12}
          onCloseAutoFocus={(e) => e.preventDefault()}
          ref={(n) => { panelRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
          className={cn('glass-pour-panel pointer-events-auto w-72 rounded-[22px] p-4 text-[var(--glass-ink)] outline-none', className)}
          {...props}
        >
          <div ref={(n) => { pour.contentRef.current = n }} style={{ opacity: 0 }}>{children}</div>
        </PopoverPrimitive.Content>
      </GlassSurface>
    </PopoverPrimitive.Portal>
  )
})

export const GlassPopoverClose = PopoverPrimitive.Close
