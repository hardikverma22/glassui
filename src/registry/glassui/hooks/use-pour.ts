'use client'
import * as React from 'react'
import { createSpring, snapSpring, stepSpring, type Spring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from './use-glass-motion'
import type { SurfaceHandle, SurfaceShapeFn } from '../ui/surface'
import { getRenderer } from '../lib/glass/renderer'

export type Rect = { x: number; y: number; w: number; h: number; r: number }

/**
 * Glass that pours out of an origin (a button, a bead) into a target panel and drains back.
 * Returns the viewport-space shape for a `layout="viewport"` Surface, the content opacity,
 * and whether the panel should stay mounted while it drains.
 */
export function usePour(open: boolean, getOrigin: () => Rect | null, targetRef: React.RefObject<HTMLElement | null>) {
  const [mounted, setMounted] = React.useState(open)
  const cleanupRef = React.useRef<() => void>(() => {})
  React.useEffect(() => () => cleanupRef.current(), [])
  // Opening mounts the panel straight away (state adjusted during render, not in an effect).
  if (open && !mounted) setMounted(true)
  const mountedRef = React.useRef(mounted)
  React.useLayoutEffect(() => { mountedRef.current = mounted }, [mounted])
  // Follows the panel when its size changes while open (e.g. a filtered list gets shorter).
  const roRef = React.useRef<ResizeObserver | null>(null)
  const glass = React.useRef<SurfaceHandle | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const s = React.useRef({
    cx: createSpring(0, { omega: 15, zeta: 0.74 }),
    cy: createSpring(0, { omega: 13, zeta: 0.7 }),
    hx: createSpring(0, { omega: 14, zeta: 0.62 }),
    hy: createSpring(0, { omega: 11, zeta: 0.6 }),
    r: createSpring(0, { omega: 14, zeta: 1 }),
    a: createSpring(0, { omega: 18, zeta: 1 }),
    c: createSpring(0, { omega: 32, zeta: 1 }),
    open,
    started: false,
    attempts: 0,
    settled: false,
  })

  const setTarget = (to: Rect, alpha: number) => {
    const v = s.current
    // Pills report huge radii (9999px); clamp so the corner never overshoots into a square.
    to = { ...to, r: Math.max(0, Math.min(to.r, to.w / 2, to.h / 2)) }
    v.cx.target = to.x + to.w / 2
    v.cy.target = to.y + to.h / 2
    v.hx.target = to.w / 2
    v.hy.target = to.h / 2
    v.r.target = to.r
    v.a.target = alpha
  }
  const snapTo = (to: Rect, alpha: number) => {
    setTarget(to, alpha)
    const v = s.current
    for (const k of ['cx', 'cy', 'hx', 'hy', 'r', 'a'] as const) snapSpring(v[k])
  }

  const targetRect = (): Rect | null => {
    const el = targetRef.current
    if (!el) return null
    const b = el.getBoundingClientRect()
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 24
    return { x: b.left, y: b.top, w: b.width, h: b.height, r }
  }

  const fallbackOrigin = (): Rect => ({ x: window.innerWidth / 2 - 22, y: 24, w: 44, h: 44, r: 22 })

  // After the panel mounts (portals can take a frame), start from the origin and pour to the target.
  const tryStart = () => {
    const o = getOrigin() ?? fallbackOrigin()
    const t = targetRect()
    if (!t || t.w < 2) return false
    snapTo(o, 0.0)
    s.current.a.x = 0.35
    setTarget(t, 1)
    if (getCapabilities().reducedMotion) snapTo(t, 1)
    s.current.started = true
    s.current.attempts = 0
    s.current.settled = false
    if (!roRef.current && typeof ResizeObserver !== 'undefined') {
      roRef.current = new ResizeObserver(() => getRenderer().schedule())
    }
    roRef.current?.disconnect()
    if (targetRef.current) roRef.current?.observe(targetRef.current)
    return true
  }
  const wake = useTicker((dt) => {
    const v = s.current
    if (!v.started) {
      // The panel may need a frame or two to mount (portals); give up after ~half a second.
      if (v.open && mountedRef.current && v.attempts++ < 30) return !tryStart()
      return false
    }
    let moving = false
    const springs: Spring[] = [v.cx, v.cy, v.hx, v.hy, v.r, v.a]
    if (getCapabilities().reducedMotion) springs.forEach((sp) => snapSpring(sp))
    else for (const sp of springs) if (stepSpring(sp, dt)) moving = true
    // Keep tracking the target while open (it may resize, or the page may scroll). Once the pour
    // has settled, follow position exactly so anchored panels never lag behind their trigger.
    if (v.open) {
      const t = targetRect()
      if (t) {
        setTarget(t, 1)
        if (v.settled) { snapSpring(v.cx); snapSpring(v.cy) }
      }
    }
    const progress = v.open && v.hx.target > 0 ? Math.min(1, (v.hx.x / Math.max(v.hx.target, 1)) * (v.hy.x / Math.max(v.hy.target, 1))) : 0
    // Content: appears once the glass has mostly opened; disappears immediately on close.
    v.c.target = v.open && progress > 0.8 ? 1 : 0
    if (getCapabilities().reducedMotion) snapSpring(v.c)
    else if (stepSpring(v.c, dt)) moving = true
    const c = contentRef.current
    if (c) c.style.opacity = String(Math.max(0, Math.min(1, v.c.x)))
    glass.current?.invalidate()
    if (v.open && !moving && progress > 0.995) v.settled = true
    if (!v.open && !moving) { v.started = false; v.settled = false; roRef.current?.disconnect(); setMounted(false) }
    return moving || v.open && progress < 0.999
  })

  React.useEffect(() => () => roRef.current?.disconnect(), [])

  const returnFocus = React.useRef<HTMLElement | null>(null)
  React.useEffect(() => {
    s.current.open = open
    if (open) {
      const a = document.activeElement
      returnFocus.current = a instanceof HTMLElement && a !== document.body ? a : null
    } else if (returnFocus.current) {
      const el = returnFocus.current
      returnFocus.current = null
      // After Radix releases its focus trap. Skip it if something else took focus on purpose
      // (a command that focuses an input, another dialog opening).
      window.setTimeout(() => {
        const a = document.activeElement
        const lost = !a || a === document.body || (targetRef.current?.contains(a) ?? false)
        if (lost && el.isConnected) el.focus({ preventScroll: true })
      }, 0)
    }
    if (!open) {
      // Safety net: never leave a drained panel mounted.
      cleanupRef.current()
      const finish = () => { if (!s.current.open) { s.current.started = false; setMounted(false) } }
      const t = window.setTimeout(finish, 1100)
      // Scrolling while it drains would leave the glass behind at a stale spot: end the drain now.
      const opts = { capture: true, passive: true } as const
      window.addEventListener('scroll', finish, opts)
      window.addEventListener('wheel', finish, opts)
      window.addEventListener('touchmove', finish, opts)
      cleanupRef.current = () => {
        window.clearTimeout(t)
        window.removeEventListener('scroll', finish, opts)
        window.removeEventListener('wheel', finish, opts)
        window.removeEventListener('touchmove', finish, opts)
      }
      const o = getOrigin() ?? fallbackOrigin()
      setTarget({ ...o, w: Math.max(o.w, 8), h: Math.max(o.h, 8) }, 0)
      wake()
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  React.useLayoutEffect(() => {
    if (!open || !mounted) return
    tryStart()
    wake()
  }, [open, mounted]) // eslint-disable-line react-hooks/exhaustive-deps


  React.useEffect(() => {
    if (!mounted) return
    const onMove = () => wake()
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, { passive: true, capture: true })
    return () => { window.removeEventListener('resize', onMove); window.removeEventListener('scroll', onMove, { capture: true }) }
  }, [mounted, wake])

  const shape: SurfaceShapeFn = React.useCallback(() => {
    const v = s.current
    if (!v.started) return null
    const hx = Math.max(v.hx.x, 4)
    const hy = Math.max(v.hy.x, 4)
    // While travelling, the glass leaves a small droplet behind at the origin (the "pour").
    const o = getOrigin()
    const dist = o ? Math.hypot(v.cx.x - (o.x + o.w / 2), v.cy.x - (o.y + o.h / 2)) : 0
    const t = v.hx.target > 0 ? v.hx.x / v.hx.target : 1
    const pour = o && v.open && t < 0.92 && dist > 4
    return {
      cx: v.cx.x, cy: v.cy.x, hx, hy, r: Math.min(Math.max(v.r.x, 4), hx, hy), alpha: Math.min(1, Math.max(0, v.a.x)),
      blob: pour ? { cx: o!.x + o!.w / 2, cy: o!.y + o!.h / 2, hx: (o!.w / 2) * (1 - t) + 2, hy: (o!.h / 2) * (1 - t) + 2, r: (Math.min(o!.w, o!.h) / 2) * (1 - t) + 2, k: 60 * (1 - t) } : null,
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { mounted, glassRef: glass, contentRef, shape }
}
