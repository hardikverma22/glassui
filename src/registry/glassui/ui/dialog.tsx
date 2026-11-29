'use client'
import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cn } from '../lib/utils'
import { usePour, type Rect } from '../hooks/use-pour'
import { Surface } from './surface'
import type { MaterialProp } from '../lib/glass/materials'

type Ctx = { open: boolean; setOpen: (v: boolean) => void; triggerRef: React.RefObject<HTMLElement | null> }
const PourContext = React.createContext<Ctx | null>(null)
const usePourCtx = () => {
  const c = React.useContext(PourContext)
  if (!c) throw new Error('Dialog parts must be inside <Dialog>')
  return c
}

export type DialogProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children: React.ReactNode }

/** A dialog that pours out of the button that opened it and drains back into it. Radix Dialog underneath. */
export function Dialog({ open, defaultOpen, onOpenChange, children }: DialogProps) {
  const controlled = open !== undefined
  const [inner, setInner] = React.useState(!!defaultOpen)
  const isOpen = controlled ? !!open : inner
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const setOpen = React.useCallback((v: boolean) => { if (!controlled) setInner(v); onOpenChange?.(v) }, [controlled, onOpenChange])
  return (
    <PourContext.Provider value={{ open: isOpen, setOpen, triggerRef }}>
      <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen} modal={isOpen}>{children}</DialogPrimitive.Root>
    </PourContext.Provider>
  )
}

export const DialogTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>>(function DialogTrigger(props, ref) {
  const { triggerRef } = usePourCtx()
  return (
    <DialogPrimitive.Trigger
      ref={(n) => { triggerRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
      {...props}
    />
  )
})

export type DialogContentProps = Omit<React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>, 'forceMount'> & {
  material?: MaterialProp
  /** Pour from this element instead of the trigger. */
  originRef?: React.RefObject<HTMLElement | null>
}

function rectOf(el: HTMLElement | null): Rect | null {
  if (!el || !el.isConnected) return null
  const b = el.getBoundingClientRect()
  if (!b.width) return null
  return { x: b.left, y: b.top, w: b.width, h: b.height, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || Math.min(b.width, b.height) / 2 }
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { className, children, material = 'frosted', originRef, ...props },
  ref,
) {
  const { open, triggerRef } = usePourCtx()
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const getOrigin = React.useCallback(() => rectOf(originRef?.current ?? triggerRef.current), [originRef, triggerRef])
  const { mounted: pourMounted, glassRef: pourGlassRef, contentRef: pourContentRef, shape: pourShape } = usePour(open, getOrigin, panelRef)
  if (!pourMounted) return null
  return (
    <DialogPrimitive.Portal forceMount>
      <DialogPrimitive.Overlay forceMount className="fixed inset-0 z-[100] glass-modal-scrim transition-opacity duration-300 data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0" />
      <Surface layout="viewport" shape={pourShape} glassRef={pourGlassRef} material={typeof material === 'string' && material === 'frosted' ? { base: 'frosted', tint: [0.97, 0.98, 0.99, 0.9], frost: 14 } : material} adaptive className="pointer-events-none fixed inset-0 z-[100]">
        <DialogPrimitive.Content
          forceMount
          onCloseAutoFocus={(e) => e.preventDefault()}
          ref={(n) => { panelRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
          className={cn(
            'glass-pour-panel pointer-events-auto fixed left-1/2 top-1/2 w-[min(460px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[28px] p-6 text-[var(--glass-ink)] outline-none',
            className,
          )}
          {...props}
        >
          <div ref={pourContentRef} style={{ opacity: 0 }}>{children}</div>
        </DialogPrimitive.Content>
      </Surface>
    </DialogPrimitive.Portal>
  )
})

export function DialogHeader({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-4 grid gap-1.5', className)} {...p} />
}
export const DialogTitle = React.forwardRef<HTMLHeadingElement, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>>(function DialogTitle({ className, ...p }, ref) {
  return <DialogPrimitive.Title ref={ref} className={cn('font-[family-name:var(--glass-font-display)] text-xl font-medium tracking-tight', className)} {...p} />
})
export const DialogDescription = React.forwardRef<HTMLParagraphElement, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>>(function DialogDescription({ className, ...p }, ref) {
  return <DialogPrimitive.Description ref={ref} className={cn('text-sm text-[var(--glass-ink-muted)]', className)} {...p} />
})
export function DialogFooter({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-6 flex justify-end gap-2', className)} {...p} />
}
export const DialogClose = DialogPrimitive.Close
