'use client'
import * as React from 'react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, setSpringConfig, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import type { MaterialProp } from '../lib/glass/materials'
import { Surface, type SurfaceHandle } from './surface'

export type IslandPresentation = 'idle' | 'compact' | 'minimal' | 'expanded'

export type IslandProps = {
  /** Accessible name, e.g. "Focus timer". */
  label: string
  /** Controlled presentation. */
  presentation?: IslandPresentation
  defaultPresentation?: IslandPresentation
  onPresentationChange?: (p: IslandPresentation) => void
  /** Compact: shown at the leading edge. Keep it narrow and balanced with `trailing`. */
  leading?: React.ReactNode
  /** Compact: shown at the trailing edge. */
  trailing?: React.ReactNode
  /** Minimal: what fits in a small circle. Prefer live data (a time) over a logo. */
  minimal?: React.ReactNode
  /** Expanded: shown under the leading/trailing row. The island grows to fit it. */
  expanded?: React.ReactNode
  /** A second activity, shown as a separate bubble beside the island. */
  detached?: React.ReactNode
  /** Accessible name of the detached bubble. */
  detachedLabel?: string
  /** Colour of the thin key line around the island; match it to your content. */
  keyline?: string
  /**
   * Tap. Without it, a tap toggles the expanded presentation. Touch and hold always expands,
   * as on iPhone.
   */
  onPress?: () => void
  /** Change this value to show an alert: the island expands, then settles back. */
  alert?: string | number
  /** What screen readers hear for an alert. */
  alertLabel?: string
  /** How long an alert stays expanded, ms. Default 3000. */
  alertDuration?: number
  /** Expanded width, px. Default 360 (capped to the space available). */
  expandedWidth?: number
  /** Room between the leading and trailing content in compact, px. Default 64. */
  gap?: number
  className?: string
}

// Apple's island is an opaque black body; this is black glass, so its rim still catches light.
const GLASS: MaterialProp = { base: 'dark', tint: [0.035, 0.04, 0.05, 0.9], frost: 12, refraction: 10, bevel: 12, rim: 0.4, specular: 0.38, shadow: 0.3, shadowBlur: 22, shadowY: 8 }
const H = 37 // compact and minimal height (Apple: 36.67pt)
const INSET = 12 // compact content inset from the ends
const PAD_X = 18 // expanded: content margin, concentric with the corner
const PAD_TOP = 14
const R_EXPANDED = 42
const MAX_H = 260
const BUBBLE_GAP = 8
// Opening: width leads and height follows a beat behind, with only a slight settle, like Apple's
// island. Closing is quicker and never bounces. Everything settles well inside two seconds.
const OPEN_W = { omega: 17, zeta: 0.84 }
const OPEN_H = { omega: 14.5, zeta: 0.86 }
const CLOSE_W = { omega: 24, zeta: 1 }
const CLOSE_H = { omega: 26, zeta: 1 }

/**
 * A Dynamic Island for the web, made of black glass. Compact shows a leading and a trailing piece
 * of live information; touch and hold (or click) and the island expands, with those two pieces
 * travelling to the top corners instead of disappearing, and the island growing to fit whatever
 * is below them. Minimal shrinks it to a circle; a second activity splits off as its own bubble.
 * Change `alert` to expand it briefly for an important update.
 */
export function Island({
  label, presentation: presProp, defaultPresentation = 'compact', onPresentationChange, leading, trailing, minimal, expanded,
  detached, detachedLabel, keyline = 'rgb(255 255 255 / 0.18)', onPress, alert, alertLabel, alertDuration = 3000,
  expandedWidth = 360, gap = 64, className,
}: IslandProps) {
  const controlled = presProp !== undefined
  const [inner, setInner] = React.useState<IslandPresentation>(defaultPresentation)
  const [alerting, setAlerting] = React.useState(false)
  const chosen = controlled ? presProp! : inner
  const pres: IslandPresentation = alerting ? 'expanded' : chosen
  // Where to go back to when an expanded island closes.
  const settled = React.useRef<IslandPresentation>(chosen === 'expanded' ? 'compact' : chosen)
  React.useLayoutEffect(() => { if (chosen !== 'expanded') settled.current = chosen }, [chosen])

  const setPres = (p: IslandPresentation) => {
    if (alerting) setAlerting(false)
    if (!controlled) setInner(p)
    onPresentationChange?.(p)
  }

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const bodyRef = React.useRef<HTMLDivElement | null>(null)
  const bubbleRef = React.useRef<HTMLDivElement | null>(null)
  const leadRef = React.useRef<HTMLDivElement | null>(null)
  const trailRef = React.useRef<HTMLDivElement | null>(null)
  const minRef = React.useRef<HTMLDivElement | null>(null)
  const expRef = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<SurfaceHandle | null>(null)
  const [maxW, setMaxW] = React.useState(expandedWidth + 2 * (H + BUBBLE_GAP) + 8)

  const st = React.useRef({
    w: createSpring(126, OPEN_W), h: createSpring(H, OPEN_H),
    sep: createSpring(0, { omega: 12, zeta: 0.84 }), // detached bubble: 0 inside the island … 1 apart
    rootW: 0, lw: 0, tw: 0, mw: 0, eh: 0, first: true, r: H / 2,
    tw0: -1, th0: -1, // the current target, so a re-render never re-aims a spring that is on its way
  })
  // Latest props for the measuring code, which runs outside React renders.
  const live = React.useRef({ pres, hasExpanded: expanded != null, hasDetached: detached != null, expandedWidth, gap })
  React.useLayoutEffect(() => { live.current = { pres, hasExpanded: expanded != null, hasDetached: detached != null, expandedWidth, gap } })

  // Target size for each presentation.
  const target = () => {
    const s = st.current
    const L = live.current
    const avail = Math.max(160, (s.rootW || L.expandedWidth + 40) - 16)
    if (L.pres === 'expanded') return { w: Math.min(L.expandedWidth, avail), h: clamp(PAD_TOP + 28 + (L.hasExpanded ? 10 + s.eh : 0) + 16, 72, MAX_H) }
    if (L.pres === 'minimal') return { w: clamp(s.mw + 14, H, 45), h: H }
    if (L.pres === 'idle') return { w: 126, h: H }
    const slot = Math.max(s.lw, s.tw)
    return { w: Math.min(avail, Math.max(126, slot * 2 + INSET * 2 + L.gap)), h: H }
  }

  const retarget = () => {
    const s = st.current
    const t = target()
    s.sep.target = live.current.hasDetached && live.current.pres !== 'expanded' ? 1 : 0
    if (s.first) { s.w.x = s.w.target = t.w; s.h.x = s.h.target = t.h; snapSpring(s.sep); s.first = false; s.tw0 = t.w; s.th0 = t.h; return }
    // Only a real change of target re-aims the springs (and picks open or close timing), so the
    // re-renders a live activity causes every second never disturb a morph in flight.
    if (Math.abs(t.w - s.tw0) < 0.5 && Math.abs(t.h - s.th0) < 0.5) return
    const growing = t.h > s.th0 + 0.5 || (t.h >= s.th0 - 0.5 && t.w > s.tw0 + 0.5)
    setSpringConfig(s.w, growing ? OPEN_W : CLOSE_W)
    setSpringConfig(s.h, growing ? OPEN_H : CLOSE_H)
    s.w.target = t.w; s.h.target = t.h
    s.tw0 = t.w; s.th0 = t.h
  }

  const place = () => {
    const s = st.current
    const w = s.w.x, h = s.h.x
    // Corner radius and content placement come from the height itself, so the shape, its corners
    // and the content travelling with them always move as one body.
    const e = clamp((h - H) / Math.max(1, 72 - H), 0, 1)
    const r = Math.min(lerp(H / 2, R_EXPANDED, e), h / 2, w / 2)
    s.r = r
    const left = s.rootW / 2 - w / 2
    const b = bodyRef.current
    if (b) { b.style.transform = `translateX(${left}px)`; b.style.width = `${w}px`; b.style.height = `${h}px`; b.style.borderRadius = `${r}px` }
    const inset = lerp(INSET, PAD_X, e)
    const top = lerp((H - 28) / 2, PAD_TOP, e)
    if (leadRef.current) leadRef.current.style.transform = `translate(${inset}px, ${top}px)`
    if (trailRef.current) trailRef.current.style.transform = `translate(${w - inset - s.tw}px, ${top}px)`
    if (minRef.current) minRef.current.style.transform = `translate(${(w - s.mw) / 2}px, ${(H - 28) / 2}px)`
    // The detached bubble slides out of the island's trailing end and lets go.
    const bb = bubbleRef.current
    if (bb) {
      const sep = clamp(s.sep.x, 0, 1.1)
      const cx = lerp(left + w - H / 2, left + w + BUBBLE_GAP + H / 2, sep)
      bb.style.transform = `translate(${cx - H / 2}px, 0) scale(${lerp(0.6, 1, clamp(sep, 0, 1))})`
      // Its content shows only once it has pulled clear, so it never sits over the island's own.
      bb.style.opacity = String(clamp((sep - 0.55) / 0.35, 0, 1))
    }
  }

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) for (const k of ['w', 'h', 'sep'] as const) snapSpring(s[k])
    else for (const k of ['w', 'h', 'sep'] as const) if (stepSpring(s[k], dt)) moving = true
    place()
    glass.current?.invalidate()
    return moving
  })

  // Measure the content once mounted and whenever it resizes; the island is sized to it.
  const measure = React.useRef(() => {})
  const measureNow = () => {
    const s = st.current
    s.rootW = rootRef.current?.clientWidth ?? 0
    s.lw = leadRef.current?.offsetWidth ?? 0
    s.tw = trailRef.current?.offsetWidth ?? 0
    s.mw = minRef.current?.offsetWidth ?? 0
    s.eh = expRef.current?.offsetHeight ?? 0
    setMaxW(Math.max(160, Math.min(s.rootW, live.current.expandedWidth + 2 * (H + BUBBLE_GAP) + 8)))
    retarget(); place(); wake()
  }
  React.useLayoutEffect(() => { measure.current = measureNow })
  React.useLayoutEffect(() => {
    measure.current()
    const ro = new ResizeObserver(() => measure.current())
    for (const el of [rootRef.current, leadRef.current, trailRef.current, minRef.current, expRef.current]) if (el) ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // A new presentation (or settings) re-aims the springs; ordinary re-renders do not.
  React.useLayoutEffect(() => { retarget(); wake() }, [pres, expanded != null, detached != null, expandedWidth, gap]) // eslint-disable-line react-hooks/exhaustive-deps

  // Alerts: expand for a moment, then settle back.
  const firstAlert = React.useRef(alert)
  const [announce, setAnnounce] = React.useState('')
  React.useEffect(() => {
    if (alert === undefined || alert === firstAlert.current) return
    firstAlert.current = undefined
    setAlerting(true)
    setAnnounce(''); const a = window.setTimeout(() => setAnnounce(alertLabel ?? ''), 60)
    const t = window.setTimeout(() => setAlerting(false), alertDuration)
    return () => { window.clearTimeout(t); window.clearTimeout(a) }
  }, [alert]) // eslint-disable-line react-hooks/exhaustive-deps

  // Expanded closes on Escape or a press anywhere else.
  React.useEffect(() => {
    if (pres !== 'expanded') return
    const down = (e: PointerEvent) => { if (!bodyRef.current?.contains(e.target as Node)) setPres(settled.current) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setPres(settled.current) }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  })  

  // Touch and hold expands; a quick tap presses.
  const hold = React.useRef<{ t?: number; fired: boolean }>({ fired: false })
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || pres === 'expanded') return
    hold.current.fired = false
    window.clearTimeout(hold.current.t)
    hold.current.t = window.setTimeout(() => { hold.current.fired = true; setPres('expanded') }, 420)
  }
  const cancelHold = () => window.clearTimeout(hold.current.t)
  const onClick = () => {
    cancelHold()
    if (hold.current.fired) { hold.current.fired = false; return }
    if (pres === 'expanded') { setPres(settled.current); return }
    if (onPress) onPress()
    else setPres('expanded')
  }

  const shape = React.useCallback((_w: number, _h: number, pad: number) => {
    const s = st.current
    const w = s.w.x, h = s.h.x
    const cx = pad + maxW / 2
    const box = { cx, cy: pad + h / 2, hx: w / 2, hy: h / 2, r: s.r ?? h / 2 }
    const sep = clamp(s.sep.x, 0, 1.1)
    if (sep < 0.01) return box
    // The bubble starts inside the island's end, bridged by a neck that thins and lets go.
    const bx = lerp(cx + w / 2 - H / 2, cx + w / 2 + BUBBLE_GAP + H / 2, sep)
    const br = (H / 2) * lerp(0.6, 1, clamp(sep, 0, 1))
    return { ...box, blob: { cx: bx, cy: pad + H / 2, hx: br, hy: br, r: br, k: Math.max(0.01, 18 * (1 - clamp((sep - 0.55) / 0.35, 0, 1))) } }
  }, [maxW])

  const showMinimal = pres === 'minimal'
  // Leading and trailing stay through expanded (they move to the corners); only compact-to-expanded keeps them on screen.
  const showCompact = pres === 'compact' || pres === 'expanded'
  const isExpanded = pres === 'expanded'
  return (
    <div ref={rootRef} role="region" aria-label={label} className={cn('glass-island relative z-20 h-[37px] w-full', className)}>
      <Surface
        glassRef={glass}
        shape={shape}
        material={GLASS}
        fallback="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
        style={{ width: maxW, height: MAX_H }}
      />
      <div
        ref={bodyRef}
        data-state={pres}
        className="glass-island-body absolute left-0 top-0 overflow-hidden text-white will-change-transform"
        style={{ boxShadow: `inset 0 0 0 1px ${keyline}`, ['--island-inner-radius' as string]: `${R_EXPANDED - PAD_X}px` }}
      >
        {/* The island itself is the button; expanded content sits above it. */}
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? `${label}: collapse` : label}
          onPointerDown={onPointerDown}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onClick={onClick}
          onKeyDown={(e) => { if (e.key === 'ArrowDown' && !isExpanded) { e.preventDefault(); setPres('expanded') } }}
          onContextMenu={(e) => e.preventDefault()}
          className="absolute inset-0 rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)] [-webkit-touch-callout:none] select-none"
        />
        {/* Content swaps never overlap: what leaves fades at once, what arrives waits for the glass
            to make room for it. */}
        <div ref={leadRef} aria-hidden={!showCompact} className={cn('pointer-events-none absolute left-0 top-0 flex h-7 items-center whitespace-nowrap text-[15px] font-semibold transition-[opacity,filter] [&_svg]:size-[18px]', showCompact ? 'opacity-100 blur-0 delay-150 duration-200' : 'opacity-0 blur-[2px] duration-75')}>{leading}</div>
        <div ref={trailRef} aria-hidden={!showCompact} className={cn('pointer-events-none absolute left-0 top-0 flex h-7 items-center whitespace-nowrap text-[15px] font-semibold tabular-nums transition-[opacity,filter] [&_svg]:size-[18px]', showCompact ? 'opacity-100 blur-0 delay-150 duration-200' : 'opacity-0 blur-[2px] duration-75')}>{trailing}</div>
        <div ref={minRef} aria-hidden={!showMinimal} className={cn('pointer-events-none absolute left-0 top-0 flex h-7 items-center whitespace-nowrap text-[13px] font-semibold tabular-nums transition-[opacity,filter] [&_svg]:size-4', showMinimal ? 'opacity-100 blur-0 delay-150 duration-200' : 'opacity-0 blur-[2px] duration-75')}>{minimal}</div>
        <div
          ref={expRef}
          aria-hidden={!isExpanded}
          inert={!isExpanded}
          className={cn(
            'absolute inset-x-0 top-[52px] px-[18px] transition-[opacity,filter,translate] ease-out',
            isExpanded ? 'translate-y-0 opacity-100 blur-0 delay-150 duration-300' : 'pointer-events-none -translate-y-1 opacity-0 blur-[2px] duration-100',
          )}
        >
          {expanded}
        </div>
      </div>
      {detached != null && (
        <div
          ref={bubbleRef}
          role="img"
          aria-label={detachedLabel}
          className="glass-island-bubble pointer-events-none absolute left-0 top-0 grid size-[37px] place-items-center rounded-full text-white [&_svg]:size-4"
          style={{ boxShadow: `inset 0 0 0 1px ${keyline}` }}
        >
          {detached}
        </div>
      )}
      <span className="sr-only" aria-live="polite">{announce}</span>
    </div>
  )
}
