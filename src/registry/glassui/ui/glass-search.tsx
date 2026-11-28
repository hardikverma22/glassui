'use client'
import * as React from 'react'
import { Command } from 'cmdk'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'

export type SearchItem = { value: string; label: string; group?: string; hint?: string; icon?: React.ReactNode; keywords?: string[] }

export type GlassSearchProps = {
  items: SearchItem[]
  /** Accessible name of the field. */
  label: string
  placeholder?: string
  onSelect?: (item: SearchItem) => void
  /** Show group chips that narrow the search to one group. Default true when items have groups. */
  scopes?: boolean
  /** Most results shown before the list scrolls (rows). Default 6. */
  maxRows?: number
  emptyText?: string
  className?: string
}

const FIELD = 48
const ROW = 44

/**
 * A search field that grows into its results: one body of glass whose height rides a spring down
 * over the list, and shuts over it again. Results are cut by the glass edge as it opens, never
 * faded. Group chips narrow the search; arrow keys, Enter and Escape work (cmdk combobox).
 */
export function GlassSearch({ items, label, placeholder = 'Search', onSelect, scopes, maxRows = 6, emptyText = 'No results', className }: GlassSearchProps) {
  const [query, setQuery] = React.useState('')
  const [scope, setScope] = React.useState<string | null>(null)
  const [focused, setFocused] = React.useState(false)
  const groups = React.useMemo(() => [...new Set(items.map((i) => i.group).filter(Boolean))] as string[], [items])
  const showScopes = (scopes ?? groups.length > 1) && groups.length > 1
  const visible = items.filter((i) => !scope || i.group === scope)
  const open = query.trim().length > 0

  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const hlRef = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<GlassHandle | null>(null)
  const st = React.useRef({
    h: createSpring(FIELD, { omega: 17, zeta: 0.82 }),
    y: createSpring(0, { omega: 26, zeta: 0.82 }),
    hh: createSpring(ROW, { omega: 26, zeta: 0.82 }),
    shown: false,
  })

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    for (const sp of [s.h, s.y, s.hh]) {
      if (getCapabilities().reducedMotion) snapSpring(sp)
      else if (stepSpring(sp, dt)) moving = true
    }
    if (hostRef.current) hostRef.current.style.height = `${s.h.x.toFixed(2)}px`
    const hl = hlRef.current
    if (hl) { hl.style.transform = `translateY(${s.y.x.toFixed(2)}px)`; hl.style.height = `${s.hh.x.toFixed(2)}px`; hl.style.opacity = s.shown ? '1' : '0' }
    glass.current?.invalidate()
    return moving
  })

  // Grow to fit the results (or shut back to the field), measured from the content.
  const measure = React.useCallback(() => {
    const inner = innerRef.current
    const s = st.current
    const content = open && inner ? Math.min(inner.scrollHeight, FIELD + 56 + maxRows * ROW) : FIELD
    s.h.target = Math.max(FIELD, content)
    wake()
  }, [open, maxRows, wake])
  React.useLayoutEffect(() => { measure() }, [measure, query, scope])

  const placeHl = React.useCallback(() => {
    const list = listRef.current
    const sel = list?.querySelector<HTMLElement>('[cmdk-item][data-selected="true"]')
    const s = st.current
    if (!list || !sel) { s.shown = false; wake(); return }
    const lr = list.getBoundingClientRect()
    const r = sel.getBoundingClientRect()
    const y = r.top - lr.top + list.scrollTop
    if (!s.shown) { snapSpring(s.y, y); snapSpring(s.hh, r.height) } else { s.y.target = y; s.hh.target = r.height }
    s.shown = true
    wake()
  }, [wake])
  React.useEffect(() => {
    const list = listRef.current
    if (!list) return
    const mo = new MutationObserver(() => { placeHl(); measure() })
    mo.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-selected'] })
    return () => mo.disconnect()
  }, [placeHl, measure])

  const select = (it: SearchItem) => { onSelect?.(it); setQuery(''); setScope(null) }

  return (
    <div ref={hostRef} className={cn('relative w-full', className)} style={{ height: FIELD }}>
      <GlassSurface
        glassRef={glass}
        material="frosted"
        adaptive
        radius={24}
        className={cn('absolute inset-x-0 top-0 h-full overflow-hidden text-[var(--glass-ink)] transition-shadow', focused && 'ring-2 ring-[var(--glass-focus)]/40')}
      >
        <Command label={label} shouldFilter loop className="flex h-full flex-col" onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); setQuery(''); setScope(null) } }}>
          <div ref={innerRef} className="flex flex-col">
            <div className="flex h-12 shrink-0 items-center gap-3 px-4">
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-[var(--glass-ink-muted)]"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              {scope && (
                <button type="button" onClick={() => setScope(null)} className="glass-rise shrink-0 rounded-full bg-[rgb(31_42_51/0.08)] px-2.5 py-1 text-xs font-semibold" aria-label={`Searching in ${scope}. Remove filter`}>
                  {scope} ×
                </button>
              )}
              <Command.Input
                value={query}
                onValueChange={setQuery}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => { if (e.key === 'Backspace' && !query && scope) setScope(null) }}
                placeholder={placeholder}
                aria-label={label}
                className="h-full w-full min-w-0 border-0 bg-transparent text-[15px] outline-none placeholder:text-[var(--glass-ink-muted)]"
                style={{ outline: 'none' }}
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="grid size-7 shrink-0 place-items-center rounded-full text-[var(--glass-ink-muted)] hover:bg-white/50">
                  <svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.8"><path d="M2 2l8 8M10 2l-8 8" /></svg>
                </button>
              )}
            </div>
            <div className={cn(!open && 'hidden')}>
              {showScopes && (
                <div className="flex gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none]" role="group" aria-label="Search in">
                  {groups.map((g, i) => (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={scope === g}
                      onClick={() => setScope(scope === g ? null : g)}
                      style={{ ['--i' as string]: i }}
                      className="glass-rise shrink-0 rounded-full border border-[rgb(31_42_51/0.12)] bg-white/40 px-3 py-1 text-xs font-medium text-[var(--glass-ink-muted)] transition-colors hover:text-[var(--glass-ink)] aria-pressed:border-transparent aria-pressed:bg-[var(--glass-ink)] aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]"
                    >
                      {g}
                    </button>
                  ))}
                </div>
              )}
              <Command.List ref={listRef} className="relative overflow-y-auto overscroll-contain px-2 pb-2" style={{ maxHeight: maxRows * ROW }} onScroll={placeHl}>
                <div ref={hlRef} aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0 rounded-[14px] bg-[rgb(255_255_255/0.7)] opacity-0 shadow-[inset_0_1px_0_#fff,0_4px_12px_-6px_rgb(31_42_51/0.3)]" />
                <Command.Empty className="px-3 py-3 text-sm text-[var(--glass-ink-muted)]">{emptyText}</Command.Empty>
                {visible.map((it, i) => (
                  <Command.Item
                    key={`${it.value}-${scope ?? 'all'}`}
                    value={`${it.label} ${it.group ?? ''} ${it.value}`}
                    keywords={it.keywords}
                    onSelect={() => select(it)}
                    style={{ ['--i' as string]: Math.min(i, 8) }}
                    className="glass-rise relative z-[1] flex cursor-pointer items-center gap-3 rounded-[14px] px-3 text-[15px]"
                  >
                    <span className="flex h-11 min-w-0 flex-1 items-center gap-3">
                      {it.icon && <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/60 [&_svg]:size-4">{it.icon}</span>}
                      <span className="truncate">{it.label}</span>
                    </span>
                    {(it.hint || it.group) && <span className="shrink-0 text-xs text-[var(--glass-ink-muted)]">{it.hint ?? it.group}</span>}
                  </Command.Item>
                ))}
              </Command.List>
            </div>
          </div>
        </Command>
      </GlassSurface>
    </div>
  )
}
