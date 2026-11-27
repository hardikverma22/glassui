'use client'
import * as React from 'react'
import { cn } from '../lib/utils'
import { getRenderer } from '../lib/glass/renderer'
import { scenes, type SceneDef, type SceneName } from '../lib/glass/scenes'
import { getCapabilities } from '../hooks/use-glass-motion'

export type GlassBackdropProps = React.HTMLAttributes<HTMLDivElement> & {
  /** A built-in scene ("sky", "lake", "rain", "stage") or your own `{ draw, animated }`. */
  scene?: SceneName | SceneDef
  /** An image to show and bend instead of a scene (same-origin or CORS-enabled). */
  src?: string
  /** Stop animating (the last frame stays). */
  paused?: boolean
  /** Accessible description of the scene, if it carries meaning. Otherwise it is decorative. */
  label?: string
}

/**
 * The surface glass bends. Paints a scene or image behind its children and registers it with the
 * renderer, so every glass surface placed over it refracts the real pixels underneath.
 */
export const GlassBackdrop = React.forwardRef<HTMLDivElement, GlassBackdropProps>(function GlassBackdrop(
  { scene = 'stage', src, paused = false, label, className, children, ...rest },
  ref,
) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const def: SceneDef = typeof scene === 'string' ? scenes[scene] : scene
  const defRef = React.useRef(def)
  defRef.current = def
  const paintRef = React.useRef<(() => void) | null>(null)
  const pausedRef = React.useRef(paused)
  pausedRef.current = paused

  React.useImperativeHandle(ref, () => wrapRef.current!, [])

  React.useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const r = getRenderer()
    const handle = r.supported ? r.registerBackdrop({ el: canvas, source: canvas }) : null
    let w = 0, h = 0, res = 1, visible = true, time = 0, since = 1, img: HTMLImageElement | null = null

    const paint = () => {
      if (!w || !h) return
      ctx.setTransform(res, 0, 0, res, 0, 0)
      if (img && img.complete && img.naturalWidth) {
        const s = Math.max(w / img.naturalWidth, h / img.naturalHeight)
        const iw = img.naturalWidth * s, ih = img.naturalHeight * s
        ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih)
      } else {
        defRef.current.draw(ctx, w, h, time)
      }
      handle?.invalidate()
    }

    paintRef.current = paint
    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      w = Math.max(1, Math.round(rect.width))
      h = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      res = Math.min(dpr, defRef.current.resolution ?? 1)
      // Cap the backdrop texture size; scenes are soft and do not need more.
      const max = 2600
      res = Math.min(res, max / Math.max(w, h))
      canvas.width = Math.round(w * res)
      canvas.height = Math.round(h * res)
      paint()
    }

    if (src) {
      img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = paint
      img.src = src
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) r.schedule() })
    io.observe(wrap)
    resize()
    document.fonts?.ready.then(paint)

    const stop = r.addTicker((dt) => {
      const d = defRef.current
      if (!d.animated || src || !visible || pausedRef.current || getCapabilities().reducedMotion || document.hidden) return false
      time += dt
      since += dt
      if (since >= 1 / (d.fps ?? 30)) { since = 0; paint() }
      return true
    })
    return () => { stop(); ro.disconnect(); io.disconnect(); handle?.dispose() }
  }, [src, typeof scene === 'string' ? scene : 'custom']) // eslint-disable-line react-hooks/exhaustive-deps

  // A new inline scene object: repaint with it, without tearing anything down.
  React.useEffect(() => { paintRef.current?.() }, [def])

  React.useEffect(() => { if (!paused) getRenderer().schedule() }, [paused])

  return (
    <div ref={wrapRef} data-glass-backdrop="" className={cn('relative isolate', className)} {...rest}>
      <canvas
        ref={canvasRef}
        aria-hidden={label ? undefined : true}
        role={label ? 'img' : undefined}
        aria-label={label}
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      />
      {children}
    </div>
  )
})
