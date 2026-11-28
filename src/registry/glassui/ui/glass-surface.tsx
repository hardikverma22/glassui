'use client'
import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cn } from '../lib/utils'
import { getRenderer, type Shape } from '../lib/glass/renderer'
import { resolveMaterial, type Material, type MaterialProp } from '../lib/glass/materials'
import { createSpring, motionPresets, snapSpring, stepSpring, type MotionPreset } from '../lib/glass/springs'
import { getCapabilities } from '../hooks/use-glass-motion'
import { useGlassContext } from './glass-provider'

export type GlassHandle = {
  /** Redraw on the next frame (call after changing anything your `shape` reads). */
  invalidate: () => void
  /** The element the glass is attached to. */
  element: HTMLElement | null
  /** Swell into the pressed lens for a moment and settle back (e.g. when an action succeeds). */
  pulse: (ms?: number) => void
}

export type GlassShapeFn = (w: number, h: number, pad: number) => Shape | null

export type GlassSurfaceProps = Omit<React.HTMLAttributes<HTMLElement>, 'color'> & {
  /** Render the glass onto your own element (a <button>, a Next <Link>…). */
  asChild?: boolean
  /** clear · frosted · tinted · dark, or a partial material object. */
  material?: MaterialProp
  /** Any CSS colour; tints the glass. */
  tint?: string
  /** Corner radius in px, or "pill". Default 24. */
  radius?: number | 'pill'
  /** Swell under the pointer and squash when pressed. */
  interactive?: boolean
  /** Motion preset for the interactive swell. */
  motion?: MotionPreset
  /** Adapt tint and text colour to stay readable over any backdrop (sets `data-ink`). */
  adaptive?: boolean
  /** Extra canvas around the element for the shadow and the swell. Default 28. */
  pad?: number
  /** "viewport": the glass can travel anywhere on screen (dialogs, palettes). Needs `shape`. */
  layout?: 'element' | 'viewport'
  /** Custom shape, in canvas px. Overrides the element box. */
  shape?: GlassShapeFn
  /**
   * What to paint without WebGL. "box": frosted CSS on the element's own box (default for normal
   * surfaces). "none": nothing; the component draws its own fallback (default with a custom shape).
   */
  fallback?: 'box' | 'none'
  /** Let glass placed on top of this surface bend it (e.g. a droplet inside a track). */
  provideBackdrop?: boolean
  /** Per-frame material overrides (e.g. solid at rest, clear while moving). */
  liveMaterial?: () => Partial<Material>
  /** With `interactive`: the material it blends into while pressed (e.g. clear lens from solid). */
  pressMaterial?: Partial<Material>
  /** Imperative handle (invalidate). */
  glassRef?: React.Ref<GlassHandle>
}

const HOVER_X = { omega: 20, zeta: 0.62 }
const HOVER_Y = { omega: 17, zeta: 0.58 }
const PRESS = { omega: 22, zeta: 0.55 }

export const GlassSurface = React.forwardRef<HTMLElement, GlassSurfaceProps>(function GlassSurface(
  {
    asChild, material, tint, radius = 24, interactive = false, motion, adaptive = false, pad = 28, layout = 'element',
    shape, fallback, provideBackdrop = false, liveMaterial, pressMaterial, glassRef, className, style, children, onPointerEnter, onPointerLeave, onPointerDown, onPointerUp, onPointerCancel,
    onFocus, onBlur, ...rest
  },
  forwardedRef,
) {
  const ctx = useGlassContext()
  const elRef = React.useRef<HTMLElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const handleRef = React.useRef<{ invalidate: () => void; dispose: () => void } | null>(null)
  const [mode, setMode] = React.useState<'pending' | 'webgl' | 'css' | 'solid'>('pending')

  const mat = React.useMemo<Material>(() => resolveMaterial(material ?? ctx.material, tint), [material, ctx.material, tint])
  const matRef = React.useRef(mat)
  matRef.current = mat
  const liveRef = React.useRef(liveMaterial)
  liveRef.current = liveMaterial
  const pressRef = React.useRef(pressMaterial)
  pressRef.current = pressMaterial
  const shapeRef = React.useRef(shape)
  shapeRef.current = shape
  const radiusRef = React.useRef(radius)
  radiusRef.current = radius

  // Interactive swell: width and height ride different springs so they overshoot out of phase.
  const springs = React.useRef({ x: createSpring(0, HOVER_X), y: createSpring(0, HOVER_Y), p: createSpring(0, PRESS) })
  const interaction = React.useRef({ hover: false, focus: false, down: false, pulse: false, touch: false })

  const setRefs = React.useCallback((node: HTMLElement | null) => {
    elRef.current = node
    if (typeof forwardedRef === 'function') forwardedRef(node)
    else if (forwardedRef) forwardedRef.current = node
  }, [forwardedRef])

  React.useImperativeHandle(glassRef, () => ({
    invalidate: () => handleRef.current?.invalidate(),
    get element() { return elRef.current },
    pulse: (ms = 260) => {
      interaction.current.pulse = true
      retargetRef.current()
      window.setTimeout(() => { interaction.current.pulse = false; retargetRef.current() }, ms)
    },
  }), [])

  // Decide the rendering tier.
  const { caps, quality } = ctx
  React.useEffect(() => {
    if (caps.forcedColors || caps.reducedTransparency || caps.moreContrast) setMode('solid')
    else if (quality === 'css' || !getRenderer().supported) setMode('css')
    else setMode('webgl')
  }, [caps.forcedColors, caps.reducedTransparency, caps.moreContrast, caps.webgl2, quality])

  // Register with the renderer.
  React.useEffect(() => {
    if (mode !== 'webgl') return
    const el = elRef.current
    const canvas = canvasRef.current
    if (!el || !canvas) return
    const r = getRenderer()
    const s = springs.current
    const handle = r.registerSurface({
      el,
      canvas,
      mode: layout,
      pad,
      adaptive,
      provides: provideBackdrop,
      material: () => {
        let m = liveRef.current ? { ...matRef.current, ...liveRef.current() } : matRef.current
        const pm = pressRef.current
        const k = Math.max(0, Math.min(1, s.p.x))
        if (pm && k > 0) {
          const out = { ...m } as Material
          for (const key of Object.keys(pm) as (keyof Material)[]) {
            const a = m[key], b = pm[key]
            if (typeof a === 'number' && typeof b === 'number') (out[key] as number) = a + (b - a) * k
            else if (Array.isArray(a) && Array.isArray(b)) (out[key] as number[]) = a.map((v, i) => v + ((b as number[])[i] - v) * k)
          }
          m = out
        }
        return m
      },
      shape: (w, h) => {
        if (shapeRef.current) return shapeRef.current(w, h, pad)
        const rad = radiusRef.current === 'pill' ? Math.min(w, h) / 2 : radiusRef.current
        const grow = Math.min(w, h)
        // Pressed, the body swells noticeably wider than tall, like a drop pushed from above.
        // A finger gets the fuller swell (it hides the middle of the control, so the edges carry
        // the feedback); a mouse or trackpad gets a quieter one, as Apple's Liquid Glass does.
        const k = interaction.current.touch ? 1.35 : 1
        const ex = s.x.x * Math.min(10, 2 + w * 0.035) * k
        const ey = s.y.x * Math.min(4.5, 1.4 + grow * 0.06) * k
        return { cx: pad + w / 2, cy: pad + h / 2, hx: w / 2 + ex, hy: h / 2 + ey, r: rad + Math.min(ex, ey) * 0.5, press: s.p.x }
      },
      onTint: (d) => { el.dataset.ink = d.ink },
      onBackdrop: (has) => {
        el.dataset.backdrop = has ? 'live' : 'none'
        // First frame is on screen: cross-fade from the CSS look to the WebGL glass.
        if (!el.dataset.drawn) { el.dataset.drawn = ''; canvas.style.opacity = '1' }
      },
    })
    handleRef.current = handle
    const stop = r.addTicker((dt) => {
      let moving = false
      if (getCapabilities().reducedMotion) {
        for (const k of ['x', 'y', 'p'] as const) if (s[k].x !== s[k].target) { snapSpring(s[k]); moving = true }
        if (moving) handle.invalidate()
        return false
      }
      for (const k of ['x', 'y', 'p'] as const) if (stepSpring(s[k], dt)) moving = true
      if (moving) handle.invalidate()
      return moving
    })
    return () => { stop(); handle.dispose(); handleRef.current = null }
  }, [mode, layout, pad, adaptive, provideBackdrop])

  React.useEffect(() => { handleRef.current?.invalidate() }, [mat, radius, shape])

  const retarget = () => {
    const s = springs.current
    const i = interaction.current
    // Pressed: the glass swells into a lens. Hover and focus only hint at it.
    const down = i.down || i.pulse
    const lvl = down ? 1 : i.hover || i.focus ? 0.18 : 0
    s.x.target = lvl
    s.y.target = lvl
    s.p.target = down ? 1 : 0
    getRenderer().schedule()
  }
  const retargetRef = React.useRef(retarget)
  retargetRef.current = retarget
  const preset = motionPresets[motion ?? ctx.motion]
  React.useEffect(() => {
    // Map the chosen preset onto the swell springs while keeping the out-of-phase ratio.
    const s = springs.current
    const scale = preset.omega / motionPresets.liquid.omega
    s.x.omega = HOVER_X.omega * scale
    s.y.omega = HOVER_Y.omega * scale
    s.x.zeta = Math.max(HOVER_X.zeta, preset.zeta * 0.9)
    s.y.zeta = Math.max(HOVER_Y.zeta, preset.zeta * 0.8)
  }, [preset])

  const handlers = interactive
    ? {
        onPointerEnter: (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType === 'mouse') { interaction.current.hover = true; retarget() } onPointerEnter?.(e) },
        onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { interaction.current.hover = false; interaction.current.down = false; retarget(); onPointerLeave?.(e) },
        onPointerDown: (e: React.PointerEvent<HTMLElement>) => { interaction.current.down = true; interaction.current.touch = e.pointerType === 'touch'; retarget(); onPointerDown?.(e) },
        onPointerUp: (e: React.PointerEvent<HTMLElement>) => { interaction.current.down = false; retarget(); onPointerUp?.(e) },
        onPointerCancel: (e: React.PointerEvent<HTMLElement>) => { interaction.current.down = false; retarget(); onPointerCancel?.(e) },
        onFocus: (e: React.FocusEvent<HTMLElement>) => { if ((e.target as HTMLElement).matches?.(':focus-visible')) { interaction.current.focus = true; retarget() } onFocus?.(e) },
        onBlur: (e: React.FocusEvent<HTMLElement>) => { interaction.current.focus = false; retarget(); onBlur?.(e) },
      }
    : { onPointerEnter, onPointerLeave, onPointerDown, onPointerUp, onPointerCancel, onFocus, onBlur }

  const Comp = (asChild ? Slot : 'div') as React.ElementType
  const rad = radius === 'pill' ? 9999 : radius
  const canvasStyle: React.CSSProperties =
    layout === 'element'
      ? { position: 'absolute', left: -pad, top: -pad, width: `calc(100% + ${pad * 2}px)`, height: `calc(100% + ${pad * 2}px)`, zIndex: -1, pointerEvents: 'none', opacity: 0, transition: 'opacity 220ms ease-out' }
      : { position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: -1, pointerEvents: 'none', opacity: 0, transition: 'opacity 220ms ease-out' }

  return (
    <Comp
      ref={setRefs}
      data-glass=""
      data-glass-mode={mode}
      data-glass-layout={layout}
      data-glass-fallback={fallback ?? (shape || layout === 'viewport' ? 'none' : 'box')}
      data-glass-tinted={mat.tint[3] >= 0.5 ? '' : undefined}
      className={cn('relative isolate', interactive && 'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-[var(--glass-focus,#2f6f96)]', className)}
      style={{
        borderRadius: layout === 'element' ? rad : undefined,
        ['--glass-frost' as string]: `${Math.max(mat.frost, 8)}px`,
        ['--glass-tint' as string]: `rgba(${Math.round(mat.tint[0] * 255)},${Math.round(mat.tint[1] * 255)},${Math.round(mat.tint[2] * 255)},${mat.tint[3]})`,
        // CSS look without WebGL: clear glass needs a little body, tinted glass keeps its colour.
        ['--glass-fallback-bg' as string]: mat.tint[3] < 0.3 ? `rgba(255,255,255,${(0.24 + mat.tint[3]).toFixed(2)})` : `rgba(${Math.round(mat.tint[0] * 255)},${Math.round(mat.tint[1] * 255)},${Math.round(mat.tint[2] * 255)},${Math.max(mat.tint[3], 0.85)})`,
        ...style,
      }}
      {...rest}
      {...handlers}
    >
      <Slottable>{children}</Slottable>
      {mode === 'webgl' && <canvas ref={canvasRef} data-glass-canvas="" aria-hidden="true" style={canvasStyle} />}
    </Comp>
  )
})
