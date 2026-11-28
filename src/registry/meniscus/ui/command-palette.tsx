'use client'
import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { Command } from 'cmdk'
import { cn } from '../lib/utils'
import { usePour, type Rect } from '../hooks/use-pour'
import { GlassSurface } from './glass-surface'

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
 * filtered as you type. Built on cmdk (combobox + listbox semantics) inside a Radix Dialog.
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
  const pour = usePour(open, getOrigin, panelRef)
  const [query, setQuery] = React.useState('')

  React.useEffect(() => {
    if (!hotkey) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); onOpenChange(!open) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hotkey, open, onOpenChange])

  React.useEffect(() => { if (open) setQuery('') }, [open])

  const run = (fn: () => void) => { onOpenChange(false); window.setTimeout(fn, 0) }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange} modal={open}>
      {pour.mounted && (
        <Dialog.Portal forceMount>
          <Dialog.Overlay forceMount className="fixed inset-0 z-[100] bg-[rgb(31_42_51/0.1)] transition-opacity duration-300 data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0" />
          <GlassSurface layout="viewport" shape={pour.shape} glassRef={pour.glass} material={{ base: 'frosted', tint: [1, 1, 1, 0.6] }} adaptive className="pointer-events-none fixed inset-0 z-[100]">
            <Dialog.Content
              forceMount
              onCloseAutoFocus={(e) => e.preventDefault()}
              ref={panelRef}
              aria-describedby={undefined}
              className="mn-pour-panel pointer-events-auto fixed left-1/2 top-[14vh] w-[min(600px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[26px] text-[var(--mn-ink)] outline-none"
            >
              <VisuallyHidden><Dialog.Title>Command palette</Dialog.Title></VisuallyHidden>
              <div ref={(n) => { pour.contentRef.current = n }} style={{ opacity: 0 }}>
                <Command label="Command palette" loop className="flex flex-col">
                  <div className="flex items-center gap-3 border-b border-[rgb(31_42_51/0.1)] px-5">
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--mn-ink-muted)]"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    <Command.Input value={query} onValueChange={setQuery} placeholder={placeholder} className="h-14 w-full border-0 bg-transparent text-[15px] shadow-none outline-none ring-0 placeholder:text-[var(--mn-ink-muted)]" style={{ outline: 'none', boxShadow: 'none' }} />
                    <kbd className="rounded-md bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 text-xs text-[var(--mn-ink-muted)]">esc</kbd>
                  </div>
                  <Command.List className="max-h-[min(380px,55vh)] overflow-y-auto overscroll-contain p-2">
                    <Command.Empty className="px-4 py-10 text-center text-sm text-[var(--mn-ink-muted)]">{emptyText}</Command.Empty>
                    {groups.map((g) => (
                      <Command.Group key={g.heading} heading={g.heading} className="px-1 py-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--mn-ink-muted)]">
                        {g.items.map((it) => (
                          <Command.Item
                            key={it.id}
                            value={`${it.label} ${it.id}`}
                            keywords={it.keywords}
                            onSelect={() => run(it.onSelect)}
                            className={cn(
                              'flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] transition-[background-color,box-shadow,transform] duration-200',
                              'data-[selected=true]:bg-[rgb(255_255_255/0.62)] data-[selected=true]:shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_4px_14px_-6px_rgb(31_42_51/0.3)]',
                            )}
                          >
                            {it.icon && <span aria-hidden="true" className="grid size-8 place-items-center rounded-xl bg-[rgb(255_255_255/0.5)] text-[var(--mn-ink)]">{it.icon}</span>}
                            <span className="flex-1">
                              {it.label}
                              {it.hint && <span className="ml-2 text-sm text-[var(--mn-ink-muted)]">{it.hint}</span>}
                            </span>
                            {it.shortcut && <kbd className="rounded-md bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 text-xs text-[var(--mn-ink-muted)]">{it.shortcut}</kbd>}
                          </Command.Item>
                        ))}
                      </Command.Group>
                    ))}
                  </Command.List>
                </Command>
              </div>
            </Dialog.Content>
          </GlassSurface>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  )
}
