'use client'
import * as React from 'react'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassBackdrop } from './glass-backdrop'
import { GlassSurface, type GlassHandle } from './glass-surface'
import type { Material } from '../lib/glass/materials'
import type { SceneDef, SceneName } from '../lib/glass/scenes'

export type MagnifierLensProps = {
  /** Image to inspect (same-origin or CORS-enabled). Or pass `scene`. */
  src?: string
  scene?: SceneName | SceneDef
  /** Describes the image for screen readers. */
  alt: string
  /** Starting magnification (1.5–4). */
  zoom?: number
  /** Lens diameter in px. */
  size?: number
  className?: string
  ref?: React.Ref<HTMLDivElement>
}

/**
 * An optical magnifier for photos, maps and fine print. The lens follows the pointer (or your
 * finger), its rim compresses the image the way real glass does, and the middle magnifies.
 * Keyboard: arrows move it, + and − change the zoom, which is announced.
 */
export function MagnifierLens({ src, scene, alt, zoom = 2.2, size = 168, className, ref }: MagnifierLensProps) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const lensRef = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<GlassHandle | null>(null)
  const fbRef = React.useRef<HTMLCanvasElement | null>(null)
  const zRef = React.useRef(zoom)
  const [z, setZ] = React.useState(zoom)
  const [announce, setAnnounce] = React.useState('')
  const st = React.useRef({
    x: createSpring(0, { omega: 26, zeta: 0.82 }),
    y: createSpring(0, { omega: 26, zeta: 0.82 }),
    z: createSpring(zoom, { omega: 12, zeta: 0.7 }),
    hold: createSpring(0, { omega: 18, zeta: 0.5 }),
    lastX: 0,
    lastY: 0,
    ready: false,
    moved: false,
  })

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    for (const sp of [s.x, s.y, s.z, s.hold]) {
      if (getCapabilities().reducedMotion) snapSpring(sp)
      else if (stepSpring(sp, dt)) moving = true
    }
    const l = lensRef.current
    if (l) l.style.transform = `translate(${(s.x.x - size / 2).toFixed(2)}px, ${(s.y.x - size / 2).toFixed(2)}px)`
    glass.current?.invalidate()
    // Without WebGL (or in solid mode) magnify with a plain canvas copy, so the feature never disappears.
    const fb = fbRef.current
    if (fb && fb.offsetParent !== null) {
      const src = wrapRef.current?.querySelector('[data-glass-backdrop] canvas') as HTMLCanvasElement | null
      const fctx = fb.getContext('2d')
      if (src && fctx && src.width) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        if (fb.width !== Math.round(size * dpr)) { fb.width = Math.round(size * dpr); fb.height = Math.round(size * dpr) }
        const wrap = wrapRef.current!
        const k = src.width / wrap.clientWidth
        const span = size / s.z.x
        fctx.clearRect(0, 0, fb.width, fb.height)
        fctx.drawImage(src, (s.x.x - span / 2) * k, (s.y.x - span / 2) * k, span * k, span * k, 0, 0, fb.width, fb.height)
      }
      moving = moving || false
    }
    return moving
  })

  React.useEffect(() => {
    const w = wrapRef.current
    if (!w) return
    const s = st.current
    // Start in view, and stay centred while the layout settles until the person moves the lens.
    const place = () => {
      if (s.moved) return
      const r = w.getBoundingClientRect()
      snapSpring(s.x, clamp(r.width * 0.6, size / 2 + 6, r.width - size / 2 - 6))
      snapSpring(s.y, clamp(r.height * 0.5, size / 2 + 6, r.height - size / 2 - 6))
      wake()
    }
    place()
    s.ready = true
    const ro = new ResizeObserver(place)
    ro.observe(w)
    return () => ro.disconnect()
  }, [wake, size])
  React.useEffect(() => { st.current.z.target = z; zRef.current = z; wake() }, [z, wake])
  // React wheel listeners are passive; zooming with Ctrl/⌘ + wheel needs a real one to stop page zoom.
  React.useEffect(() => {
    const w = wrapRef.current
    if (!w) return
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      e.preventDefault()
      const n = Math.round(clamp(zRef.current - e.deltaY * 0.01, 1.5, 4) * 10) / 10
      setZ(n)
      setAnnounce(`Zoom ${n} times`)
    }
    w.addEventListener('wheel', onWheel, { passive: false })
    return () => w.removeEventListener('wheel', onWheel)
  }, [])

  const moveTo = (x: number, y: number) => {
    const w = wrapRef.current
    if (!w) return
    const s = st.current
    s.moved = true
    s.x.target = clamp(x, size * 0.25, w.clientWidth - size * 0.25)
    s.y.target = clamp(y, size * 0.25, w.clientHeight - size * 0.25)
    wake()
  }
  const local = (e: React.PointerEvent) => { const r = wrapRef.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const }
  const setZoom = (v: number) => { const n = Math.round(clamp(v, 1.5, 4) * 10) / 10; setZ(n); setAnnounce(`Zoom ${n} times`) }

  const shape = React.useCallback((w: number, h: number, pad: number) => {
    const s = st.current
    const vx = s.x.x - s.lastX
    const vy = s.y.x - s.lastY
    s.lastX = s.x.x
    s.lastY = s.y.x
    const stretch = Math.min(6, Math.hypot(vx, vy) * 0.35)
    const r = w / 2 + s.hold.x * 6
    return { cx: pad + w / 2, cy: pad + h / 2, hx: r + stretch * 0.5, hy: r - stretch * 0.3, r: r + stretch, press: s.hold.x * 0.5 }
  }, [])
  const live = React.useCallback((): Partial<Material> => {
    const s = st.current
    return { magnify: s.z.x + s.hold.x * 0.25, refraction: lerp(28, 40, s.hold.x), bevel: size * 0.16, chroma: 0.22 }
  }, [size])

  return (
    <div
      ref={(n) => { wrapRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
      tabIndex={0}
      role="group"
      aria-roledescription="magnifier"
      aria-label={`${alt}. Magnifier: arrow keys move the lens, plus and minus zoom.`}
      className={cn('relative touch-none select-none overflow-hidden rounded-[28px] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-[var(--glass-focus)]', className)}
      onPointerMove={(e) => { const [x, y] = local(e); moveTo(x, y) }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); st.current.hold.target = 1; const [x, y] = local(e); moveTo(x, y) }}
      onPointerUp={() => { st.current.hold.target = 0; wake() }}
      onPointerCancel={() => { st.current.hold.target = 0; wake() }}
      onKeyDown={(e) => {
        const s = st.current
        const step = e.shiftKey ? 64 : 24
        const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
        if (map[e.key]) { e.preventDefault(); moveTo(s.x.target + map[e.key][0], s.y.target + map[e.key][1]) }
        if (e.key === '+' || e.key === '=') { e.preventDefault(); setZoom(z + 0.5) }
        if (e.key === '-' || e.key === '_') { e.preventDefault(); setZoom(z - 0.5) }
      }}
    >
      <GlassBackdrop src={src} scene={scene ?? 'lake'} label={alt} className="absolute inset-0" />
      <div ref={lensRef} className="pointer-events-none absolute left-0 top-0" style={{ width: size, height: size }}>
        <GlassSurface glassRef={glass} shape={shape} liveMaterial={live} radius={999} pad={40} material={{ base: 'clear', tint: [1, 1, 1, 0.02], shadow: 0.3, shadowBlur: 26, shadowY: 12, rim: 1, specular: 0.85 }} className="size-full rounded-full" aria-hidden="true">
          <canvas ref={fbRef} className="glass-fallback absolute inset-0 size-full rounded-full shadow-[0_0_0_2px_rgb(255_255_255/0.9),0_12px_30px_-8px_rgb(20_32_42/0.5)]" />
        </GlassSurface>
      </div>
      <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[rgb(31_42_51/0.55)] px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur" aria-hidden="true">{z.toFixed(1)}×</span>
      <span className="sr-only" aria-live="polite">{announce}</span>
    </div>
  )
}
