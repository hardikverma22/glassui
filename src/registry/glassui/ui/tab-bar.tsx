'use client'
import * as React from 'react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, setSpringConfig, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import type { Material } from '../lib/glass/materials'
import { Surface, type SurfaceHandle } from './surface'

export type TabBarItem = { value: string; label: string; icon: React.ReactNode; /** A small count, e.g. unread messages. */ badge?: number }

export type TabBarProps = {
  items: TabBarItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Accessible name, e.g. "Main". */
  'aria-label': string
  /**
   * Shrink to the current tab while the page scrolls down, and come back on scroll up. Pass true
   * for the window, or a ref to the element that scrolls.
   */
  minimizeOnScroll?: boolean | React.RefObject<HTMLElement | null>
  className?: string
}

const H = 62
const PAD = 4
const ITEM_W = 76
const COMPACT = H // minimized: a circle, the bar's own height

/**
 * A floating glass tab bar. The selection is a lens: solid at rest; press and drag across the
 * tabs and it follows your finger as clear, magnifying glass, then settles solid on the tab you
 * let go over. Scrolling down shrinks the bar to the current tab (the others fade first, then the
 * glass gathers); scrolling up, or a tap, brings it back.
 */
export function TabBar({ items, value: valueProp, defaultValue, onValueChange, 'aria-label': ariaLabel, minimizeOnScroll = false, className }: TabBarProps) {
  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.value)
  const value = controlled ? valueProp : inner
  const index = Math.max(0, items.findIndex((i) => i.value === value))
  const select = (v: string) => { if (v === value) return; if (!controlled) setInner(v); onValueChange?.(v) }

  const [minimized, setMinimized] = React.useState(false)
  const uid = React.useId()
  const full = items.length * ITEM_W + PAD * 2
  const bar = React.useRef<SurfaceHandle | null>(null)
  const lens = React.useRef<SurfaceHandle | null>(null)
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const fallbackRef = React.useRef<HTMLSpanElement | null>(null)

  const st = React.useRef({
    x: createSpring(index, { omega: 16, zeta: 0.8 }), // lens position, in items
    lens: createSpring(0, { omega: 18, zeta: 0.9 }), // 0 solid … 1 clear lens
    w: createSpring(full, { omega: 16, zeta: 0.86 }), // bar width
    m: createSpring(0, { omega: 16, zeta: 0.9 }), // 0 full … 1 minimized, for moving the current tab
    drag: null as null | { id: number; left: number },
    pointerX: 0,
    ready: false,
  })

  // Where the lens and each tab sit, given how minimized the bar is.
  // Minimized, the current tab centres in the gathered circle.
  const slotX = (i: number, m: number) => lerp(PAD + i * ITEM_W, COMPACT / 2 - ITEM_W / 2, i === index ? m : 0)

  const draw = () => {
    const s = st.current
    const m = clamp(s.m.x, 0, 1)
    itemRefs.current.forEach((el, i) => {
      if (!el) return
      const x = slotX(i, m) - (PAD + i * ITEM_W)
      el.style.transform = x ? `translateX(${x}px)` : ''
    })
    const fb = fallbackRef.current
    if (fb) { fb.style.transform = `translateX(${lensX() - ITEM_W / 2}px)` }
    navRef.current?.style.setProperty('--bar-w', `${s.w.x}px`)
  }
  const lensX = () => {
    const s = st.current
    const m = clamp(s.m.x, 0, 1)
    return lerp(PAD + s.x.x * ITEM_W, PAD, m) + ITEM_W / 2 - lerp(0, (ITEM_W - (COMPACT - PAD * 2)) / 2, m)
  }

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    // The lens clears while pressed and on the way; it turns solid again as it arrives.
    const away = s.drag ? 1 : Math.min(1, Math.abs(s.x.x - s.x.target) * 2.2)
    s.lens.target = away
    for (const sp of [s.x, s.lens, s.w, s.m]) {
      if (getCapabilities().reducedMotion) snapSpring(sp)
      else if (stepSpring(sp, dt)) moving = true
    }
    draw()
    bar.current?.invalidate()
    lens.current?.invalidate()
    return moving || !!s.drag
  })

  React.useLayoutEffect(() => {
    const s = st.current
    s.x.target = index
    if (!s.ready) { snapSpring(s.x); s.ready = true }
    wake()
  }, [index, wake])

  // Minimize: the other tabs fade out first (CSS), then the glass gathers around the current one.
  React.useEffect(() => {
    const s = st.current
    const go = minimized ? 1 : 0
    const t = window.setTimeout(() => {
      setSpringConfig(s.w, minimized ? { omega: 16, zeta: 0.9 } : { omega: 15, zeta: 0.82 })
      s.w.target = minimized ? COMPACT : full
      s.m.target = go
      wake()
    }, minimized ? 90 : 0)
    return () => window.clearTimeout(t)
  }, [minimized, full, wake])

  React.useEffect(() => {
    if (!minimizeOnScroll) return
    const el = minimizeOnScroll === true ? null : minimizeOnScroll.current
    const target: HTMLElement | Window = el ?? window
    let last = el ? el.scrollTop : window.scrollY
    let acc = 0
    const onScroll = () => {
      const y = el ? el.scrollTop : window.scrollY
      const d = y - last
      last = y
      // A little hysteresis so tiny scrolls back and forth don't flicker it.
      acc = Math.sign(d) === Math.sign(acc) ? acc + d : d
      if (y < 8) setMinimized(false)
      else if (acc > 24) setMinimized(true)
      else if (acc < -24) setMinimized(false)
    }
    target.addEventListener('scroll', onScroll, { passive: true })
    return () => target.removeEventListener('scroll', onScroll)
  }, [minimizeOnScroll])

  // Press and drag across the tabs: the lens follows the pointer.
  const navRef = React.useRef<HTMLElement | null>(null)
  const localX = (clientX: number) => clientX - (navRef.current?.getBoundingClientRect().left ?? 0)
  const fingerIndex = () => clamp((st.current.pointerX - PAD - ITEM_W / 2) / ITEM_W, 0, items.length - 1)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    if (minimized) { setMinimized(false); return }
    const s = st.current
    s.drag = { id: e.pointerId, left: 0 }
    s.pointerX = localX(e.clientX)
    // While held, the lens chases the finger on a fast spring: it glides there, then tracks it.
    setSpringConfig(s.x, { omega: 34, zeta: 0.92 })
    s.x.target = fingerIndex()
    e.currentTarget.setPointerCapture(e.pointerId)
    wake()
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = st.current
    if (!s.drag || s.drag.id !== e.pointerId) return
    s.pointerX = localX(e.clientX)
    s.x.target = fingerIndex()
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const s = st.current
    if (!s.drag || s.drag.id !== e.pointerId) return
    const i = clamp(Math.round(fingerIndex()), 0, items.length - 1)
    // The same spring carries on to the tab, at the calm settle speed, keeping its velocity.
    setSpringConfig(s.x, { omega: 16, zeta: 0.8 })
    s.drag = null
    s.x.target = i
    select(items[i].value)
    wake()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key
    let n = index
    if (k === 'ArrowRight') n = index + 1
    else if (k === 'ArrowLeft') n = index - 1
    else if (k === 'Home') n = 0
    else if (k === 'End') n = items.length - 1
    else return
    e.preventDefault()
    n = (n + items.length) % items.length
    select(items[n].value)
    itemRefs.current[n]?.focus()
  }

  const barShape = React.useCallback((w: number, h: number, pad: number) => {
    // Anchored at the leading edge: minimizing gathers the glass toward the current tab there.
    const bw = st.current.w.x
    return { cx: pad + bw / 2, cy: pad + h / 2, hx: bw / 2, hy: h / 2, r: h / 2 }
  }, [])
  const lensShape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    const p = clamp(s.lens.x, 0, 1.08)
    const m = clamp(s.m.x, 0, 1)
    const hw = lerp(ITEM_W / 2 - 2, (COMPACT - PAD * 2) / 2, m) + 3 * p
    const hy = h / 2 - PAD + 2 * p
    return { cx: pad + lensX(), cy: pad + h / 2, hx: hw, hy, r: Math.min(hy, hw) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const live = React.useCallback((): Partial<Material> => {
    const l = clamp(st.current.lens.x, 0, 1)
    const lc = l * l
    return { tint: [1, 1, 1, lerp(0.92, 0.04, lc)], refraction: lerp(3, 14, l), magnify: lerp(1, 1.08, l), specular: lerp(0.3, 0.8, l), rim: lerp(0.5, 0.95, l), shadow: lerp(0.12, 0.1, l) }
  }, [])

  return (
    <div className={cn('flex justify-center', className)}>
      <div className="relative" style={{ width: full, height: H }}>
        <Surface glassRef={bar} shape={barShape} material="frosted" provideBackdrop adaptive fallback="none" aria-hidden="true" className="pointer-events-none absolute inset-0" />
        <nav
          ref={navRef}
          aria-label={ariaLabel}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="glass-tab-bar absolute inset-0 touch-none select-none"
          data-minimized={minimized || undefined}
        >
          <Surface
            aria-hidden="true"
            glassRef={lens}
            shape={lensShape}
            liveMaterial={live}
            pad={22}
            material={{ base: 'clear', chroma: 0 }}
            fallback="none"
            className="pointer-events-none absolute inset-0"
          >
            <span ref={fallbackRef} className="glass-fallback glass-fallback-glass absolute left-0 rounded-full" style={{ top: PAD, bottom: PAD, width: ITEM_W }} />
          </Surface>
          {/* Badge counts are the tabs' descriptions (outside the buttons, so each name stays exactly its visible label). */}
          {items.map((it) => (it.badge ? <span key={`d-${it.value}`} id={`${uid}-${it.value}-badge`} className="sr-only">{it.badge} new</span> : null))}
          {items.map((it, i) => {
            const on = i === index
            const hidden = minimized && !on
            return (
              <button
                key={it.value}
                ref={(n) => { itemRefs.current[i] = n }}
                type="button"
                tabIndex={on ? 0 : -1}
                aria-current={on ? 'page' : undefined}
                aria-hidden={hidden || undefined}
                aria-describedby={it.badge ? `${uid}-${it.value}-badge` : undefined}
                onClick={(e) => { if (e.detail === 0) select(it.value) }}
                className={cn(
                  'absolute top-0 z-10 flex flex-col items-center justify-center gap-0.5 rounded-full outline-none transition-[opacity,color,filter] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)] [&_svg]:size-6',
                  on ? 'text-[var(--glass-accent,#2f6f96)]' : 'text-[var(--glass-ink,#1f2a33)]',
                  hidden ? 'pointer-events-none opacity-0 blur-[2px] duration-100' : 'opacity-100 blur-0 delay-100 duration-200',
                )}
                style={{ left: PAD + i * ITEM_W, width: ITEM_W, height: H }}
              >
                {/* Minimized, the label is gone, so the icon moves to the circle's true centre. */}
                <span className={cn('relative transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]', minimized && 'translate-y-[6.5px]')}>
                  {it.icon}
                  {it.badge ? <span aria-hidden="true" className="absolute -right-2.5 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#e5484d] px-1 text-[10px] font-semibold leading-none text-white tabular-nums">{it.badge > 99 ? '99+' : it.badge}</span> : null}
                </span>
                <span className={cn('text-[10.5px] font-semibold leading-none transition-opacity duration-150', minimized && 'opacity-0')}>{it.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
