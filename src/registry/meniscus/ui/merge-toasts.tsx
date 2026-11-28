'use client'
import * as React from 'react'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'

// ---------------------------------------------------------------- store
export type ToastData = {
  id: number
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  duration: number
  createdAt: number
}
type Listener = () => void
let toasts: ToastData[] = []
let seq = 0
const listeners = new Set<Listener>()
const emit = () => listeners.forEach((l) => l())

/** Show a notification. Returns its id. */
export function toast(title: string, opts: { description?: string; action?: ToastData['action']; duration?: number } = {}) {
  // Toasts with an action stay until dismissed (WCAG 2.2.1), unless a duration is given.
  const t: ToastData = { id: ++seq, title, description: opts.description, action: opts.action, duration: opts.duration ?? (opts.action ? Infinity : 5000), createdAt: Date.now() }
  toasts = [...toasts, t]
  emit()
  return t.id
}
/** Dismiss one notification, or all of them. */
toast.dismiss = (id?: number) => {
  toasts = id === undefined ? [] : toasts.filter((t) => t.id !== id)
  emit()
}

const subscribe = (l: Listener) => { listeners.add(l); return () => { listeners.delete(l) } }
const getSnapshot = () => toasts
const EMPTY: ToastData[] = []
export const useToasts = () => React.useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)

// ---------------------------------------------------------------- view
export type ToasterProps = { className?: string; /** Accessible name of the notifications region. */ label?: string }

const DROP = 74

/**
 * Notifications that merge instead of piling up. A new toast rises into the stack, melts into it
 * and the count goes up. Hover or focus the stack (or press "Show all") to see every message.
 * New messages are announced politely to screen readers.
 */
export function Toaster({ className, label = 'Notifications' }: ToasterProps) {
  const list = useToasts()
  const [shown, setShown] = React.useState<ToastData | null>(null)
  const [expanded, setExpanded] = React.useState(false)
  const [announce, setAnnounce] = React.useState('')
  const hoverRef = React.useRef(false)
  const focusRef = React.useRef(false)
  const timerRef = React.useRef<number | undefined>(undefined)
  const glass = React.useRef<GlassHandle | null>(null)
  const cardRef = React.useRef<HTMLDivElement | null>(null)
  const st = React.useRef({
    alpha: createSpring(0, { omega: 14, zeta: 0.9 }),
    grow: createSpring(0, { omega: 13, zeta: 0.5 }),
    squash: createSpring(0, { omega: 16, zeta: 0.28 }),
    inY: createSpring(DROP, { omega: 12, zeta: 0.75 }),
    incoming: null as ToastData | null,
  })
  const front = list[list.length - 1] ?? null

  const wake = useTicker((dt) => {
    const s = st.current
    const reduce = getCapabilities().reducedMotion
    let moving = false
    for (const k of ['alpha', 'grow', 'squash', 'inY'] as const) {
      if (reduce) snapSpring(s[k])
      else if (stepSpring(s[k], dt)) moving = true
    }
    // Incoming droplet reached the stack: melt it in.
    if (s.incoming && s.inY.x < 8) {
      const inc = s.incoming
      s.incoming = null
      s.squash.v = reduce ? 0 : -5
      setShown(inc)
    }
    if (cardRef.current) cardRef.current.style.opacity = String(Math.max(0, Math.min(1, (s.alpha.x - 0.4) / 0.6)))
    glass.current?.invalidate()
    return moving || !!s.incoming
  })

  // React to the store.
  React.useEffect(() => {
    const s = st.current
    if (!front) {
      s.alpha.target = 0
      s.grow.target = 0
      s.incoming = null
      wake()
      return
    }
    // Clear first so the same message twice is announced twice.
    const msg = `${front.title}${front.description ? `. ${front.description}` : ''}`
    setAnnounce('')
    window.setTimeout(() => setAnnounce(msg), 60)
    if (!shown || s.alpha.target === 0) {
      setShown(front)
      s.alpha.target = 1
      s.grow.target = 1
      s.grow.x = 0.4
    } else if (front.id !== shown.id && front.createdAt >= shown.createdAt) {
      s.incoming = front
      snapSpring(s.inY, DROP)
      s.inY.target = 0
    } else {
      setShown(front) // a newer one was dismissed; show the previous
    }
    wake()
  }, [front?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => { if (list.length < 2) setExpanded(false) }, [list.length])

  // Auto-dismiss, paused while hovered, focused or expanded.
  React.useEffect(() => {
    if (!front || expanded || !Number.isFinite(front.duration)) return
    const left = Math.max(1200, front.duration - (Date.now() - front.createdAt))
    const tick = () => {
      if (hoverRef.current || focusRef.current) { timerRef.current = window.setTimeout(tick, 800); return }
      toast.dismiss(front.id)
    }
    timerRef.current = window.setTimeout(tick, left)
    return () => window.clearTimeout(timerRef.current)
  }, [front, expanded])

  const shape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    const g = s.grow.x
    const sq = s.squash.x
    const hx = (w / 2) * (0.6 + 0.4 * g) + sq * 6
    const hy = (h / 2) * (0.5 + 0.5 * g) - sq * 4
    const inc = s.incoming
    return {
      cx: pad + w / 2, cy: pad + h / 2, hx, hy, r: Math.min(22, hy), alpha: Math.max(0, Math.min(1, s.alpha.x)),
      blob: inc ? { cx: pad + w / 2, cy: pad + h / 2 + s.inY.x, hx: w * 0.36, hy: 18, r: 18, k: Math.max(0, 34 * (1 - s.inY.x / DROP)) } : null,
    }
  }, [])

  const count = list.length
  const others = count - 1

  return (
    <section
      aria-label={label}
      className={cn('pointer-events-none fixed bottom-5 left-1/2 z-[60] w-[min(400px,calc(100vw-24px))] -translate-x-1/2', className)}
      onPointerEnter={() => { hoverRef.current = true }}
      onPointerLeave={() => { hoverRef.current = false }}
      onFocus={() => { focusRef.current = true }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) focusRef.current = false }}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">{announce}</div>

      {expanded && (
        <ol className="pointer-events-auto mb-2 grid gap-2">
          {list.slice(0, -1).reverse().map((t) => (
            <li key={t.id}>
              <GlassSurface material="frosted" radius={20} className="flex items-center gap-3 px-4 py-3 text-[var(--mn-ink)]" adaptive>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  {t.description && <p className="truncate text-[13px] text-[var(--mn-ink-muted)]">{t.description}</p>}
                </div>
                <button type="button" onClick={() => toast.dismiss(t.id)} aria-label={`Dismiss: ${t.title}`} className="grid size-7 place-items-center rounded-full text-[var(--mn-ink-muted)] hover:bg-[rgb(255_255_255/0.4)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.6"><path d="M2 2l8 8M10 2l-8 8" /></svg>
                </button>
              </GlassSurface>
            </li>
          ))}
        </ol>
      )}

      <GlassSurface
        glassRef={glass}
        shape={shape}
        pad={DROP + 20}
        material="frosted"
        adaptive
        radius={22}
        className={cn('text-[var(--mn-ink)]', shown && front ? 'pointer-events-auto' : 'pointer-events-none')}
      >
        <div ref={cardRef} className={cn('mn-fallback-card flex min-h-[60px] items-center gap-3 rounded-[22px] py-3 pl-4 pr-2', !front && 'invisible')} style={{ opacity: 0 }}>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{shown?.title}</p>
            {shown?.description && <p className="truncate text-[13px] text-[var(--mn-ink-muted)]">{shown.description}</p>}
          </div>
          {shown?.action && (
            <button type="button" onClick={() => { shown.action!.onClick(); toast.dismiss(shown.id) }} className="rounded-full bg-[rgb(255_255_255/0.5)] px-3 py-1.5 text-[13px] font-medium hover:bg-[rgb(255_255_255/0.75)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">
              {shown.action.label}
            </button>
          )}
          {others > 0 && (
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)} className="rounded-full bg-[rgb(31_42_51/0.08)] px-2.5 py-1 text-xs font-semibold tabular-nums hover:bg-[rgb(31_42_51/0.14)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">
              <span aria-hidden="true">+{others}</span>
              <span className="sr-only">{expanded ? 'Hide' : 'Show'} {others} more {others === 1 ? 'notification' : 'notifications'}</span>
            </button>
          )}
          {shown && (
            <button type="button" onClick={() => toast.dismiss(shown.id)} aria-label={`Dismiss: ${shown.title}`} className="grid size-8 place-items-center rounded-full text-[var(--mn-ink-muted)] hover:bg-[rgb(255_255_255/0.4)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.6"><path d="M2 2l8 8M10 2l-8 8" /></svg>
            </button>
          )}
        </div>
      </GlassSurface>
    </section>
  )
}
