'use client'
import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { cn } from '../lib/utils'
import { usePour, type Rect } from '../hooks/use-pour'
import { GlassSurface } from './glass-surface'
import type { MaterialProp } from '../lib/glass/materials'

type Ctx = { open: boolean; setOpen: (v: boolean) => void; triggerRef: React.RefObject<HTMLElement | null> }
const PourContext = React.createContext<Ctx | null>(null)
const usePourCtx = () => {
  const c = React.useContext(PourContext)
  if (!c) throw new Error('PourDialog parts must be inside <PourDialog>')
  return c
}

export type PourDialogProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children: React.ReactNode }

/** A dialog that pours out of the button that opened it and drains back into it. Radix Dialog underneath. */
export function PourDialog({ open, defaultOpen, onOpenChange, children }: PourDialogProps) {
  const controlled = open !== undefined
  const [inner, setInner] = React.useState(!!defaultOpen)
  const isOpen = controlled ? !!open : inner
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const setOpen = React.useCallback((v: boolean) => { if (!controlled) setInner(v); onOpenChange?.(v) }, [controlled, onOpenChange])
  return (
    <PourContext.Provider value={{ open: isOpen, setOpen, triggerRef }}>
      <Dialog.Root open={isOpen} onOpenChange={setOpen} modal={isOpen}>{children}</Dialog.Root>
    </PourContext.Provider>
  )
}

export const PourDialogTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof Dialog.Trigger>>(function PourDialogTrigger(props, ref) {
  const { triggerRef } = usePourCtx()
  return (
    <Dialog.Trigger
      ref={(n) => { triggerRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
      {...props}
    />
  )
})

export type PourDialogContentProps = Omit<React.ComponentPropsWithoutRef<typeof Dialog.Content>, 'forceMount'> & {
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

export const PourDialogContent = React.forwardRef<HTMLDivElement, PourDialogContentProps>(function PourDialogContent(
  { className, children, material = 'frosted', originRef, ...props },
  ref,
) {
  const { open, triggerRef } = usePourCtx()
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const getOrigin = React.useCallback(() => rectOf(originRef?.current ?? triggerRef.current), [originRef, triggerRef])
  const pour = usePour(open, getOrigin, panelRef)
  if (!pour.mounted) return null
  return (
    <Dialog.Portal forceMount>
      <Dialog.Overlay forceMount className="fixed inset-0 z-[100] bg-[rgb(31_42_51/0.12)] transition-opacity duration-300 data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0" />
      <GlassSurface layout="viewport" shape={pour.shape} glassRef={pour.glass} material={typeof material === 'string' && material === 'frosted' ? { base: 'frosted', tint: [1, 1, 1, 0.6] } : material} adaptive className="pointer-events-none fixed inset-0 z-[100]">
        <Dialog.Content
          forceMount
          onCloseAutoFocus={(e) => e.preventDefault()}
          ref={(n) => { panelRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
          className={cn(
            'glass-pour-panel pointer-events-auto fixed left-1/2 top-1/2 w-[min(460px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[28px] p-6 text-[var(--glass-ink)] outline-none',
            className,
          )}
          {...props}
        >
          <div ref={(n) => { pour.contentRef.current = n }} style={{ opacity: 0 }}>{children}</div>
        </Dialog.Content>
      </GlassSurface>
    </Dialog.Portal>
  )
})

export function PourDialogHeader({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-4 grid gap-1.5', className)} {...p} />
}
export const PourDialogTitle = React.forwardRef<HTMLHeadingElement, React.ComponentPropsWithoutRef<typeof Dialog.Title>>(function PourDialogTitle({ className, ...p }, ref) {
  return <Dialog.Title ref={ref} className={cn('font-[family-name:var(--glass-font-display)] text-xl font-medium tracking-tight', className)} {...p} />
})
export const PourDialogDescription = React.forwardRef<HTMLParagraphElement, React.ComponentPropsWithoutRef<typeof Dialog.Description>>(function PourDialogDescription({ className, ...p }, ref) {
  return <Dialog.Description ref={ref} className={cn('text-sm text-[var(--glass-ink-muted)]', className)} {...p} />
})
export function PourDialogFooter({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-6 flex justify-end gap-2', className)} {...p} />
}
export const PourDialogClose = Dialog.Close
