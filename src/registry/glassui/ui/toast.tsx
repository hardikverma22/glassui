'use client'
import * as React from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react'
import { cn } from '../lib/utils'
import { Surface, type SurfaceHandle } from './surface'

// ---------------------------------------------------------------- store
export type ToastType = 'default' | 'success' | 'error' | 'info' | 'warning' | 'loading'

export type ToastData = {
  id: number
  title: string
  description?: string
  type: ToastType
  icon?: React.ReactNode
  action?: { label: string; onClick: () => void }
  duration: number
  createdAt: number
  /** How many times this same toast was fired while it was showing. */
  count: number
}
type Listener = () => void
let toasts: ToastData[] = []
let seq = 0
const listeners = new Set<Listener>()
const emit = () => listeners.forEach((l) => l())

export type ToastOptions = {
  description?: string; action?: ToastData['action']; duration?: number; type?: ToastType; icon?: React.ReactNode
  /** Fire the same toast again while it is showing and it counts up (×2, ×3) instead of stacking a copy. Default true. */
  dedupe?: boolean
}

/** Show a notification. Returns its id. */
export function toast(title: string, opts: ToastOptions = {}) {
  // Toasts with an action (or loading) stay until dismissed (WCAG 2.2.1), unless a duration is given.
  const sticky = !!opts.action || opts.type === 'loading'
  const type = opts.type ?? 'default'
  // The same message again is one notification that counts up, not a pile of copies.
  const same = opts.dedupe !== false && type !== 'loading'
    ? toasts.find((x) => x.title === title && x.description === opts.description && x.type === type && x.action?.label === opts.action?.label)
    : undefined
  if (same) {
    toasts = [...toasts.filter((x) => x !== same), { ...same, action: opts.action ?? same.action, count: same.count + 1, createdAt: Date.now() }]
    emit()
    return same.id
  }
  const t: ToastData = { id: ++seq, title, description: opts.description, action: opts.action, type, icon: opts.icon, duration: opts.duration ?? (sticky ? Infinity : 5000), createdAt: Date.now(), count: 1 }
  toasts = [...toasts, t]
  emit()
  return t.id
}
type Shortcut = (title: string, opts?: Omit<ToastOptions, 'type'>) => number
toast.success = ((title, opts = {}) => toast(title, { ...opts, type: 'success' })) as Shortcut
toast.error = ((title, opts = {}) => toast(title, { ...opts, type: 'error' })) as Shortcut
toast.info = ((title, opts = {}) => toast(title, { ...opts, type: 'info' })) as Shortcut
toast.warning = ((title, opts = {}) => toast(title, { ...opts, type: 'warning' })) as Shortcut
toast.loading = ((title, opts = {}) => toast(title, { ...opts, type: 'loading' })) as Shortcut
/** Replace a toast in place (e.g. loading -> success). Its timer restarts. */
toast.update = (id: number, patch: Partial<Omit<ToastData, 'id'>>) => {
  toasts = toasts.map((t) => (t.id === id ? { ...t, ...patch, duration: patch.duration ?? (patch.type && patch.type !== 'loading' ? 5000 : t.duration), createdAt: Date.now() } : t))
  emit()
}
/** Run a promise with a loading toast that turns into success or error. */
toast.promise = <T,>(p: Promise<T>, msg: { loading: string; success: string | ((v: T) => string); error: string | ((e: unknown) => string) }) => {
  const id = toast.loading(msg.loading)
  p.then(
    (v) => toast.update(id, { type: 'success', title: typeof msg.success === 'function' ? msg.success(v) : msg.success }),
    (e) => toast.update(id, { type: 'error', title: typeof msg.error === 'function' ? msg.error(e) : msg.error }),
  )
  return p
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
export type ToasterPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
export type ToasterProps = {
  className?: string
  /** Accessible name of the notifications region. */
  label?: string
  /** Where the stack lives. Default bottom-center. */
  position?: ToasterPosition
  /** Light or dark glass. Default light. */
  tone?: 'light' | 'dark'
  /** How many merged toasts peek out behind the front one. Default 3. */
  visible?: number
  /** Always show every toast instead of merging them. */
  expand?: boolean
  /** Distance from the viewport edge (px). Default 20. */
  offset?: number
}

const SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.9 } as const
const GAP = 10
const PEEK = 9

const typeIcon: Record<Exclude<ToastType, 'default' | 'loading'>, React.ReactNode> = {
  success: <path d="m5.5 12.5 4 4L18.5 7.5" />,
  error: <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" />,
  info: <path d="M12 11v6M12 7.5v.01" />,
  warning: <path d="M12 8v5M12 16.5v.01" />,
}
const typeTone: Record<ToastType, string> = {
  default: '',
  success: 'bg-[#2f8f6a]',
  error: 'bg-[#c43d32]',
  info: 'bg-[var(--glass-accent)]',
  warning: 'bg-[#c98a12]',
  loading: '',
}

function ToastIcon({ t }: { t: ToastData }) {
  const reduce = useReducedMotion()
  const key = t.icon ? 'custom' : t.type
  if (!t.icon && t.type === 'default') return null
  return (
    <span aria-hidden="true" className="relative grid size-8 shrink-0 place-items-center">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={key}
          initial={reduce ? false : { scale: 0.4, opacity: 0, filter: 'blur(4px)' }}
          animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
          exit={{ scale: 0.4, opacity: 0, filter: 'blur(4px)', transition: { duration: 0.15 } }}
          transition={{ type: 'spring', bounce: 0.45, visualDuration: 0.35 }}
          className={cn(
            'absolute inset-0 grid place-items-center rounded-full [&_svg]:size-4',
            t.icon ? 'bg-[var(--glass-toast-chip)] text-[var(--glass-ink)]' : t.type === 'loading' ? 'text-[var(--glass-ink-muted)]' : cn('text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_4px_10px_-4px_rgb(0_0_0/0.35)]', typeTone[t.type]),
          )}
        >
          {t.icon ?? (t.type === 'loading'
            ? <svg viewBox="0 0 24 24" className="!size-5 animate-spin motion-reduce:animate-none" fill="none" strokeWidth="2.4" strokeLinecap="round"><circle cx="12" cy="12" r="9" stroke="currentColor" opacity="0.18" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" /></svg>
            : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <motion.g initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.08, ease: [0.65, 0, 0.35, 1] }}>{typeIcon[t.type as keyof typeof typeIcon]}</motion.g>
              </svg>)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** Counts down a toast's life, pausing while the stack is hovered or focused. */
function useLifetime(t: ToastData, paused: boolean) {
  const left = React.useRef(t.duration)
  React.useEffect(() => { left.current = t.duration }, [t.createdAt, t.duration])
  React.useEffect(() => {
    if (!Number.isFinite(t.duration) || paused) return
    const start = Date.now()
    const id = window.setTimeout(() => toast.dismiss(t.id), Math.max(0, left.current))
    return () => { window.clearTimeout(id); left.current -= Date.now() - start }
  }, [paused, t.id, t.duration, t.createdAt])
}

type ItemProps = {
  t: ToastData
  index: number
  offsetY: number
  height: number
  ownHeight: number
  expanded: boolean
  top: boolean
  visible: number
  paused: boolean
  onMeasure: (id: number, h: number) => void
  tone: 'light' | 'dark'
}

function ToastItem({ t, index, offsetY, height, expanded, top, visible, paused, onMeasure, tone }: ItemProps) {
  const reduce = useReducedMotion()
  const glass = React.useRef<SurfaceHandle | null>(null)
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const [swipe, setSwipe] = React.useState(0)
  useLifetime(t, paused)
  React.useLayoutEffect(() => {
    const el = innerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => onMeasure(t.id, el.offsetHeight))
    ro.observe(el)
    onMeasure(t.id, el.offsetHeight)
    return () => ro.disconnect()
  }, [t.id, onMeasure])

  const dir = top ? 1 : -1
  const behind = !expanded && index > 0
  const hidden = !expanded && index >= visible
  const y = expanded ? dir * offsetY : dir * index * PEEK
  const scale = expanded ? 1 : 1 - index * 0.05

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) {
      // Render the swipe direction first, so the exit animation carries on the way it was thrown.
      flushSync(() => setSwipe(Math.sign(info.offset.x || info.velocity.x)))
      toast.dismiss(t.id)
    }
  }

  return (
    <motion.li
      layout={false}
      data-front={index === 0 || undefined}
      // Toasts never show up in the page picture the glass bends (not their own text, not each other).
      data-glass-skip=""
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -dir * 28, scale: 0.92, filter: 'blur(6px)' }}
      animate={{ opacity: hidden ? 0 : 1, y, scale, height, filter: 'blur(0px)', zIndex: 100 - index }}
      exit={reduce ? { opacity: 0 } : swipe
        ? { x: swipe * 420, opacity: 0, transition: { duration: 0.25, ease: [0.32, 0, 0.67, 0] } }
        : { opacity: 0, scale: 0.92, y: y - dir * 14, filter: 'blur(4px)', transition: { duration: 0.2, ease: [0.32, 0, 0.67, 0] } }}
      transition={reduce ? { duration: 0 } : SPRING}
      drag={reduce ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.55}
      dragSnapToOrigin
      onDragEnd={onDragEnd}
      // The glass reads its box every frame it is invalidated: follow the spring and the drag.
      onUpdate={() => glass.current?.invalidate()}
      style={{ transformOrigin: top ? 'top center' : 'bottom center', [top ? 'top' : 'bottom']: 0 }}
      className={cn('glass-toast absolute inset-x-0 cursor-grab touch-pan-y overflow-hidden rounded-[22px] active:cursor-grabbing', hidden && 'pointer-events-none')}
      aria-hidden={behind || undefined}
      inert={behind || undefined}
    >
      {/* Real glass: it bends the page under the toast (the engine paints the page when there is
          no scene behind). Without WebGL the frosted CSS of .glass-toast shows instead. */}
      <Surface
        glassRef={glass}
        aria-hidden="true"
        radius={22}
        pad={0}
        material={tone === 'dark'
          ? { base: 'dark', tint: [0.1, 0.13, 0.17, 0.6], frost: 12, refraction: 16, rim: 0.7 }
          : { base: 'frosted', tint: [1, 1, 1, 0.5], frost: 12, refraction: 18, rim: 0.95, specular: 0.7 }}
        className="pointer-events-none absolute inset-0"
      />
      <motion.div
        ref={innerRef}
        animate={{ opacity: behind ? 0 : 1 }}
        transition={{ duration: 0.18 }}
        className="relative flex items-center gap-3 py-3 pl-3.5 pr-2"
      >
        <ToastIcon t={t} />
        <div className="min-w-0 flex-1 py-0.5">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.p
              key={t.title}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="text-[14px] font-semibold leading-5 tracking-[-0.005em]"
            >
              {t.title}
              <AnimatePresence initial={false}>
                {t.count > 1 && (
                  <motion.span
                    key={t.count}
                    aria-hidden="true"
                    initial={{ scale: 0.4, opacity: 0, filter: 'blur(3px)' }}
                    animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, transition: { duration: 0.08 } }}
                    transition={{ type: 'spring', bounce: 0.45, visualDuration: 0.3 }}
                    className="ml-1.5 inline-block rounded-full bg-[var(--glass-toast-chip)] px-1.5 align-[1px] text-[11px] font-semibold tabular-nums leading-[18px] text-[var(--glass-ink-muted)]"
                  >
                    ×{t.count}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.p>
          </AnimatePresence>
          {t.description && <p className="text-[13px] leading-[18px] text-[var(--glass-ink-muted)]">{t.description}</p>}
        </div>
        {t.action && (
          <button type="button" onClick={() => { t.action!.onClick(); toast.dismiss(t.id) }} className="shrink-0 rounded-full bg-[var(--glass-ink)] px-3 py-1.5 text-[13px] font-semibold text-[var(--glass-toast-on-ink)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]">
            {t.action.label}
          </button>
        )}
        <button type="button" onClick={() => toast.dismiss(t.id)} aria-label={`Dismiss: ${t.title}`} className="grid size-8 shrink-0 place-items-center rounded-full text-[var(--glass-ink-muted)] transition-colors hover:bg-[var(--glass-toast-chip)] hover:text-[var(--glass-ink)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]">
          <svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M2 2l8 8M10 2l-8 8" /></svg>
        </button>
      </motion.div>
    </motion.li>
  )
}

/**
 * Notifications that merge instead of piling up. New toasts slide in on a spring and the older ones
 * tuck behind them as a stack; hover or focus the stack to fan it out. Swipe sideways to dismiss.
 * Heavy frost keeps every message readable over any page. Screen readers hear each one politely.
 */
export function Toaster({ className, label = 'Notifications', position = 'bottom-center', tone = 'light', visible = 3, expand = false, offset = 20 }: ToasterProps) {
  const top = position.startsWith('top')
  const list = useToasts()
  const ordered = React.useMemo(() => [...list].reverse(), [list]) // newest first
  const [heights, setHeights] = React.useState<Record<number, number>>({})
  const [hover, setHover] = React.useState(false)
  const [focus, setFocus] = React.useState(false)
  const expanded = expand || hover || focus
  // One polite live region, cleared first so the same message twice is announced twice.
  const [announce, setAnnounce] = React.useState('')
  const front = ordered[0]
  const frontKey = front ? `${front.id}:${front.title}:${front.count}` : ''
  React.useEffect(() => {
    if (!front) return
    const clear = window.setTimeout(() => setAnnounce(''), 0)
    const id = window.setTimeout(() => setAnnounce(`${front.title}${front.description ? `. ${front.description}` : ''}${front.count > 1 ? ` (${front.count} times)` : ''}`), 60)
    return () => { window.clearTimeout(clear); window.clearTimeout(id) }
  }, [frontKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const onMeasure = React.useCallback((id: number, h: number) => {
    setHeights((m) => (m[id] === h ? m : { ...m, [id]: h }))
  }, [])
  // When the last toast goes, forget hover and focus so the next one arrives collapsed.
  const [hadToasts, setHadToasts] = React.useState(list.length > 0)
  if (list.length > 0 !== hadToasts) { setHadToasts(list.length > 0); if (!list.length) { setHover(false); setFocus(false) } }

  const frontH = heights[ordered[0]?.id] ?? 64
  const offsets: number[] = []
  let acc = 0
  for (const t of ordered) { offsets.push(acc); acc += (heights[t.id] ?? 64) + GAP }
  const total = Math.max(0, acc - GAP)
  const stackH = expanded ? total : frontH + Math.min(ordered.length - 1, visible - 1) * PEEK

  return (
    <section
      aria-label={label}
      data-tone={tone}
      className={cn(
        'glass-toaster pointer-events-none fixed z-[60] w-[min(380px,calc(100vw-24px))]',
        position.endsWith('center') && 'left-1/2 -translate-x-1/2',
        position.endsWith('left') && 'left-[var(--glass-toast-offset)]',
        position.endsWith('right') && 'right-[var(--glass-toast-offset)]',
        top ? 'top-[var(--glass-toast-offset)]' : 'bottom-[var(--glass-toast-offset)]',
        className,
      )}
      style={{ ['--glass-toast-offset' as string]: `${offset}px` }}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">{announce}</div>
      <motion.ol
        className={cn('relative', ordered.length && 'pointer-events-auto')}
        animate={{ height: ordered.length ? stackH : 0 }}
        transition={SPRING}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setFocus(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocus(false) }}
      >
        <AnimatePresence initial={false}>
          {ordered.map((t, i) => (
            <ToastItem
              key={t.id}
              t={t}
              index={i}
              offsetY={offsets[i]}
              ownHeight={heights[t.id] ?? 64}
              height={expanded || i === 0 ? heights[t.id] ?? 64 : frontH}
              expanded={expanded}
              top={top}
              visible={visible}
              paused={expanded}
              onMeasure={onMeasure}
              tone={tone}
            />
          ))}
        </AnimatePresence>
      </motion.ol>
    </section>
  )
}
