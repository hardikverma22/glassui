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
}

/**
 * An optical magnifier for photos, maps and fine print. The lens follows the pointer (or your
 * finger), its rim compresses the image the way real glass does, and the middle magnifies.
 * Keyboard: arrows move it, + and − change the zoom, which is announced.
 */
export function MagnifierLens({ src, scene, alt, zoom = 2.2, size = 168, className }: MagnifierLensProps) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const lensRef = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<GlassHandle | null>(null)
  const [z, setZ] = React.useState(zoom)
  const [announce, setAnnounce] = React.useState('')
  const st = React.useRef({
    x: createSpring(0, { omega: 13, zeta: 0.62 }),
    y: createSpring(0, { omega: 13, zeta: 0.62 }),
    z: createSpring(zoom, { omega: 12, zeta: 0.7 }),
    hold: createSpring(0, { omega: 18, zeta: 0.5 }),
    lastX: 0,
    lastY: 0,
    ready: false,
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
    return moving
  })

  React.useEffect(() => {
    const w = wrapRef.current
    if (!w) return
    const r = w.getBoundingClientRect()
    const s = st.current
    snapSpring(s.x, r.width * 0.62)
    snapSpring(s.y, r.height * 0.45)
    s.ready = true
    wake()
  }, [wake])
  React.useEffect(() => { st.current.z.target = z; wake() }, [z, wake])

  const moveTo = (x: number, y: number) => {
    const w = wrapRef.current
    if (!w) return
    const s = st.current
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
      ref={wrapRef}
      tabIndex={0}
      role="group"
      aria-roledescription="magnifier"
      aria-label={`${alt}. Magnifier: arrow keys move the lens, plus and minus zoom.`}
      className={cn('relative touch-none select-none overflow-hidden rounded-[28px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mn-focus)]', className)}
      onPointerMove={(e) => { const [x, y] = local(e); moveTo(x, y) }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); st.current.hold.target = 1; const [x, y] = local(e); moveTo(x, y) }}
      onPointerUp={() => { st.current.hold.target = 0; wake() }}
      onPointerCancel={() => { st.current.hold.target = 0; wake() }}
      onWheel={(e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(z - e.deltaY * 0.01) } }}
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
        <GlassSurface glassRef={glass} shape={shape} liveMaterial={live} radius={999} pad={40} material={{ base: 'clear', tint: [1, 1, 1, 0.02], shadow: 0.3, shadowBlur: 26, shadowY: 12, rim: 1, specular: 0.85 }} className="size-full rounded-full" aria-hidden="true" />
      </div>
      <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[rgb(31_42_51/0.55)] px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur" aria-hidden="true">{z.toFixed(1)}×</span>
      <span className="sr-only" aria-live="polite">{announce}</span>
    </div>
  )
}
