import type { SceneDef } from '@/registry/glassui'
import { contourPoint, frameFor, mixShape, type Box, type Lake, type Shape, shapeOf } from './lakes'

export type MapState = { from: Shape; to: Shape; lake: Lake; start: number }

const LEVELS = 9
const STEPS = 180
const MORPH_MS = 1100

// Shallows to deep water, then the paper of the surrounding land.
const WATER = ['#bcd8e3', '#a3c8d8', '#88b5ca', '#6c9fba', '#5389a8', '#3f7495', '#305f80', '#244d6b', '#1b3d58', '#13304a']
const LAND = '#e8ece6'
const INK = 'rgba(28, 44, 52,'

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)

function trace(ctx: CanvasRenderingContext2D, pts: { x: number; y: number }[]) {
  ctx.beginPath()
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
  ctx.closePath()
}

/**
 * The bathymetric chart behind everything: graticule and land contours on paper, then the lake
 * in nested depth bands. When the lake changes, the old shoreline flows into the new one.
 */
export function lakeScene(state: MapStore): SceneDef {
  return {
    animated: true,
    fps: 30,
    resolution: 1.5,
    draw(ctx, w, h, t) {
      const st = state.current
      const k = ease(Math.min(1, (performance.now() - st.start) / MORPH_MS))
      const shape = mixShape(st.from, st.to, k)
      const fr = frameFor(state.box ?? { x: 0, y: 0, w, h })
      const ring = (f: number) => Array.from({ length: STEPS }, (_, i) => contourPoint(fr, shape, (i / STEPS) * Math.PI * 2, f))

      // Land
      ctx.fillStyle = LAND
      ctx.fillRect(0, 0, w, h)
      const shade = ctx.createRadialGradient(fr.cx, fr.cy, fr.base * 0.6, fr.cx, fr.cy, Math.max(w, h) * 0.75)
      shade.addColorStop(0, 'rgba(255,255,255,0.55)')
      shade.addColorStop(1, 'rgba(160,176,170,0.35)')
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, w, h)

      // Graticule, with coordinates along the edges like a printed chart.
      ctx.strokeStyle = `${INK}0.07)`
      ctx.lineWidth = 1
      ctx.fillStyle = `${INK}0.38)`
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace'
      const step = 140
      for (let x = (fr.cx % step); x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
        const min = Math.round(12 + (x - fr.cx) / step)
        if (x > 30 && x < w - 60) ctx.fillText(`7°${String(((min % 60) + 60) % 60).padStart(2, '0')}′E`, x + 5, h - 10)
      }
      for (let y = (fr.cy % step); y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
        const min = Math.round(31 - (y - fr.cy) / step)
        if (y > 90 && y < h - 30) ctx.fillText(`46°${String(((min % 60) + 60) % 60).padStart(2, '0')}′N`, 8, y - 5)
      }

      // Land contours climbing away from the shore.
      for (let i = 1; i <= 7; i++) {
        trace(ctx, ring(-i * 0.16 - Math.sin(t * 0.05 + i) * 0.004))
        ctx.strokeStyle = `${INK}${i % 4 === 0 ? 0.14 : 0.07})`
        ctx.lineWidth = i % 4 === 0 ? 1.2 : 0.8
        ctx.stroke()
      }

      // Water, band by band.
      const shore = ring(0)
      ctx.save()
      trace(ctx, shore)
      ctx.fillStyle = WATER[0]
      ctx.fill()
      ctx.clip()
      for (let i = 1; i <= LEVELS; i++) {
        trace(ctx, ring(i / (LEVELS + 1)))
        ctx.fillStyle = WATER[i]
        ctx.fill()
        ctx.strokeStyle = `rgba(255,255,255,${i % 3 === 0 ? 0.42 : 0.2})`
        ctx.lineWidth = i % 3 === 0 ? 1.1 : 0.7
        ctx.stroke()
      }
      // Slow light on the surface.
      for (let i = 0; i < 5; i++) {
        const a = t * 0.07 + i * 1.7
        const x = fr.cx + Math.cos(a) * fr.base * 0.55
        const y = fr.cy + Math.sin(a * 1.3) * fr.base * 0.4
        const g = ctx.createRadialGradient(x, y, 0, x, y, fr.base * 0.5)
        g.addColorStop(0, 'rgba(255,255,255,0.10)')
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = g
        ctx.fillRect(x - fr.base, y - fr.base, fr.base * 2, fr.base * 2)
      }
      ctx.restore()

      // Shoreline
      trace(ctx, shore)
      ctx.strokeStyle = `${INK}0.55)`
      ctx.lineWidth = 1.4
      ctx.stroke()

      // Depth labels on every third contour.
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.textAlign = 'center'
      for (let i = 3; i <= LEVELS; i += 3) {
        const p = contourPoint(fr, shape, -2.5, i / (LEVELS + 1))
        ctx.fillText(`${Math.round((st.lake.maxDepth * i) / (LEVELS + 1))} m`, p.x, p.y + 3)
      }
      ctx.textAlign = 'start'
    },
  }
}

/** Holds the chart's current and target lake; the scene reads it every frame. */
export class MapStore {
  current: MapState
  /** The map's box, in the backdrop's own coordinates. */
  box: Box | null = null
  constructor(lake: Lake) { this.current = { from: shapeOf(lake), to: shapeOf(lake), lake, start: 0 } }
  setBox(box: Box) { this.box = box }
  /** Flow from wherever the shoreline is now (even mid-morph) to `lake`. */
  go(lake: Lake) {
    const m = this.current
    const k = Math.min(1, (performance.now() - m.start) / MORPH_MS)
    this.current = { from: mixShape(m.from, m.to, k), to: shapeOf(lake), lake, start: performance.now() }
  }
}
