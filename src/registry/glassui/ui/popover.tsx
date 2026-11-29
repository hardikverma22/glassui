'use client'
import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { cn } from '../lib/utils'
import { usePour, type Rect } from '../hooks/use-pour'
import { Surface } from './surface'

type Ctx = { open: boolean; triggerRef: React.RefObject<HTMLElement | null> }
const PopCtx = React.createContext<Ctx | null>(null)
const usePop = () => {
  const c = React.useContext(PopCtx)
  if (!c) throw new Error('PopoverTrigger and PopoverContent must be inside <Popover>')
  return c
}

export type PopoverProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (v: boolean) => void; children: React.ReactNode }

/** A small surface that pours out of its button, right where it is. Radix Popover underneath. */
export function Popover({ open, defaultOpen, onOpenChange, children }: PopoverProps) {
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

export const PopoverTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>>(function PopoverTrigger(props, ref) {
  const { triggerRef } = usePop()
  return <PopoverPrimitive.Trigger ref={(n) => { triggerRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }} {...props} />
})

export type PopoverContentProps = Omit<React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>, 'forceMount'>

export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  { className, children, sideOffset = 12, ...props },
  ref,
) {
  const { open: popOpen, triggerRef } = usePop()
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const getOrigin = React.useCallback((): Rect | null => {
    const el = triggerRef.current
    if (!el?.isConnected) return null
    const b = el.getBoundingClientRect()
    return { x: b.left, y: b.top, w: b.width, h: b.height, r: Math.min(b.width, b.height) / 2 }
  }, [triggerRef])
  const { mounted: pourMounted, glassRef: pourGlassRef, contentRef: pourContentRef, shape: pourShape } = usePour(popOpen, getOrigin, panelRef)
  if (!pourMounted) return null
  return (
    <PopoverPrimitive.Portal forceMount>
      <Surface layout="viewport" shape={pourShape} glassRef={pourGlassRef} material={{ base: 'frosted', tint: [0.98, 0.99, 1, 0.78], frost: 10 }} adaptive className="pointer-events-none fixed inset-0 z-[100]">
        <PopoverPrimitive.Content
          forceMount
          sideOffset={sideOffset}
          collisionPadding={12}
          onCloseAutoFocus={(e) => e.preventDefault()}
          ref={(n) => { panelRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
          className={cn('glass-pour-panel pointer-events-auto w-72 rounded-[22px] p-4 text-[var(--glass-ink)] outline-none', className)}
          {...props}
        >
          <div ref={pourContentRef} style={{ opacity: 0 }}>{children}</div>
        </PopoverPrimitive.Content>
      </Surface>
    </PopoverPrimitive.Portal>
  )
})

export const PopoverClose = PopoverPrimitive.Close
