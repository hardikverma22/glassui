'use client'
import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { Command } from 'cmdk'
import { cn } from '../lib/utils'
import { usePour, type Rect } from '../hooks/use-pour'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { Surface } from './surface'

export type CommandItem = {
  id: string
  label: string
  /** Extra words to match. */
  keywords?: string[]
  hint?: string
  shortcut?: string
  icon?: React.ReactNode
  onSelect: () => void
}
export type CommandGroup = { heading: string; items: CommandItem[] }

export type CommandPaletteProps = {
  /** Controlled open state. Leave out to let ⌘K (and your own trigger via defaultOpen) manage it. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  groups: CommandGroup[]
  placeholder?: string
  /** Toggle with ⌘K / Ctrl+K. Default true. */
  hotkey?: boolean
  /** The palette condenses out of this element (e.g. a search button in your bar). */
  originRef?: React.RefObject<HTMLElement | null>
  emptyText?: string
}

/**
 * ⌘K command palette. A bead drops from its origin and spreads into the palette; results are
 * filtered as you type. Built on cmdk (combobox + listbox semantics) inside a Radix DialogPrimitive.
 */
export function CommandPalette({ open: openProp, defaultOpen = false, onOpenChange: onOpenChangeProp, groups, placeholder = 'Type a command or search…', hotkey = true, originRef, emptyText = 'No matching commands.' }: CommandPaletteProps) {
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner
  const onOpenChange = React.useCallback((v: boolean) => { if (openProp === undefined) setInner(v); onOpenChangeProp?.(v) }, [openProp, onOpenChangeProp])
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const getOrigin = React.useCallback((): Rect | null => {
    const el = originRef?.current
    if (!el || !el.isConnected) return null
    const b = el.getBoundingClientRect()
    return { x: b.left, y: b.top, w: b.width, h: b.height, r: Math.min(b.width, b.height) / 2 }
  }, [originRef])
  const { mounted: pourMounted, glassRef: pourGlassRef, contentRef: pourContentRef, shape: pourShape } = usePour(open, getOrigin, panelRef)
  const [query, setQuery] = React.useState('')
  // One highlight that glides to the selected result on a spring (instead of rows flickering).
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const hlRef = React.useRef<HTMLDivElement | null>(null)
  const hl = React.useRef({ y: createSpring(0, { omega: 24, zeta: 0.8 }), h: createSpring(44, { omega: 24, zeta: 0.8 }), shown: false })
  const wakeHl = useTicker((dt) => {
    const s = hl.current
    let moving = false
    for (const sp of [s.y, s.h]) { if (getCapabilities().reducedMotion) snapSpring(sp); else if (stepSpring(sp, dt)) moving = true }
    const el = hlRef.current
    if (el) { el.style.transform = `translateY(${s.y.x.toFixed(2)}px)`; el.style.height = `${s.h.x.toFixed(2)}px`; el.style.opacity = s.shown ? '1' : '0' }
    return moving
  })
  const placeHl = React.useCallback(() => {
    const list = listRef.current
    const sel = list?.querySelector<HTMLElement>('[cmdk-item][data-selected="true"]')
    const s = hl.current
    if (!list || !sel) { s.shown = false; wakeHl(); return }
    const lr = list.getBoundingClientRect()
    const r = sel.getBoundingClientRect()
    const y = r.top - lr.top + list.scrollTop
    if (!s.shown) { snapSpring(s.y, y); snapSpring(s.h, r.height) } else { s.y.target = y; s.h.target = r.height }
    s.shown = true
    wakeHl()
  }, [wakeHl])
  React.useEffect(() => {
    if (!pourMounted) return
    const highlight = hl.current
    let mo: MutationObserver | null = null
    const t = window.setInterval(() => {
      const list = listRef.current
      if (!list || mo) return
      mo = new MutationObserver(placeHl)
      mo.observe(list, { subtree: true, attributes: true, attributeFilter: ['data-selected'], childList: true })
      placeHl()
    }, 30)
    return () => { window.clearInterval(t); mo?.disconnect(); highlight.shown = false }
  }, [pourMounted, placeHl])

  React.useEffect(() => {
    if (!hotkey) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); onOpenChange(!open) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hotkey, open, onOpenChange])

  // Every opening starts with an empty query (adjusted during render, so there is no stale frame).
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) { setWasOpen(open); if (open) setQuery('') }

  const run = (fn: () => void) => { onOpenChange(false); window.setTimeout(fn, 0) }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} modal={open}>
      {pourMounted && (
        <DialogPrimitive.Portal forceMount>
          <DialogPrimitive.Overlay forceMount className="fixed inset-0 z-[100] glass-modal-scrim transition-opacity duration-300 data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0" />
          <Surface layout="viewport" shape={pourShape} glassRef={pourGlassRef} material={{ base: 'frosted', tint: [0.97, 0.98, 0.99, 0.9], frost: 14 }} adaptive className="pointer-events-none fixed inset-0 z-[100]">
            <DialogPrimitive.Content
              forceMount
              onCloseAutoFocus={(e) => e.preventDefault()}
              ref={panelRef}
              aria-describedby={undefined}
              className="glass-pour-panel pointer-events-auto fixed left-1/2 top-[14vh] w-[min(600px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[26px] text-[var(--glass-ink)] outline-none"
            >
              <VisuallyHidden><DialogPrimitive.Title>Command palette</DialogPrimitive.Title></VisuallyHidden>
              <div ref={pourContentRef} style={{ opacity: 0 }}>
                <Command label="Command palette" loop className="flex flex-col">
                  <div className="flex items-center gap-3 border-b border-[rgb(31_42_51/0.1)] px-5">
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--glass-ink-muted)]"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    <Command.Input value={query} onValueChange={setQuery} placeholder={placeholder} className="h-14 w-full border-0 bg-transparent text-base shadow-none outline-none ring-0 placeholder:text-[var(--glass-ink-muted)]" style={{ outline: 'none', boxShadow: 'none' }} />
                    <kbd className="rounded-md bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 text-xs text-[var(--glass-ink-muted)]">esc</kbd>
                  </div>
                  {/* Fixed height: typing filters inside the panel, it never resizes it. */}
                  <Command.List ref={listRef} className="relative h-[min(360px,52vh)] overflow-y-auto overscroll-contain p-2" onScroll={placeHl}>
                    <div ref={hlRef} aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0 rounded-2xl bg-[rgb(255_255_255/0.66)] opacity-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.95),0_6px_16px_-8px_rgb(31_42_51/0.35)] transition-opacity duration-150" />
                    <Command.Empty className="glass-rise grid h-full place-items-center px-4 text-center text-sm text-[var(--glass-ink-muted)]">{emptyText}</Command.Empty>
                    {groups.map((g, gi) => (
                      <Command.Group key={`${g.heading}-${query}`} style={{ ['--g' as string]: gi }} heading={g.heading} className="px-1 py-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--glass-ink-muted)]">
                        {g.items.map((it, ii) => (
                          <Command.Item
                            key={it.id}
                            style={{ ['--i' as string]: ii }}
                            value={`${it.label} ${it.id}`}
                            keywords={it.keywords}
                            onSelect={() => run(it.onSelect)}
                            className={cn(
                              'glass-rise relative z-[1] flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px]',
                            )}
                          >
                            {it.icon && <span aria-hidden="true" className="grid size-8 place-items-center rounded-xl bg-[rgb(255_255_255/0.5)] text-[var(--glass-ink)]">{it.icon}</span>}
                            <span className="flex-1">
                              {it.label}
                              {it.hint && <span className="ml-2 text-sm text-[var(--glass-ink-muted)]">{it.hint}</span>}
                            </span>
                            {it.shortcut && <kbd className="rounded-md bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 text-xs text-[var(--glass-ink-muted)]">{it.shortcut}</kbd>}
                          </Command.Item>
                        ))}
                      </Command.Group>
                    ))}
                  </Command.List>
                </Command>
              </div>
            </DialogPrimitive.Content>
          </Surface>
        </DialogPrimitive.Portal>
      )}
    </DialogPrimitive.Root>
  )
}
