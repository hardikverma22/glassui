'use client'
import * as React from 'react'
import { cn, clamp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { getRenderer } from '../lib/glass/renderer'
import { Surface, type SurfaceHandle } from './surface'

type V = string | number

export type PickerProps = {
  values: V[]
  value?: V
  defaultValue?: V
  onValueChange?: (value: V) => void
  'aria-label': string
  /** How a value is shown and announced. */
  format?: (v: V) => string
  /** Visible rows (odd). Default 5. */
  rows?: number
  rowHeight?: number
  width?: number
  /** Opaque plate colour behind the numbers. */
  plate?: string
  ink?: string
  className?: string
}

const ROW_ANGLE = 0.36

/**
 * A wheel picker for times, dates and numbers. A cylindrical glass lens sits over the middle row
 * and magnifies the chosen value; the rest of the drum curves away. role="spinbutton", so arrow
 * keys, Page Up/Down, Home and End work, and screen readers announce the value.
 */
export function Picker({ values, value, defaultValue, onValueChange, format = String, rows = 5, rowHeight = 40, width = 120, plate = '#eef3f6', ink = '#1f2a33', className, ...aria }: PickerProps) {
  const controlled = value !== undefined
  const [inner, setInner] = React.useState<V>(defaultValue ?? values[0])
  const current = controlled ? value! : inner
  const index = Math.max(0, values.findIndex((v) => v === current))

  const height = rows * rowHeight
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const lens = React.useRef<SurfaceHandle | null>(null)
  const backRef = React.useRef<{ invalidate: () => void; dispose: () => void } | null>(null)
  const st = React.useRef({ pos: createSpring(index, { omega: 16, zeta: 0.8 }), drag: null as null | { y: number; pos: number; t: number; v: number; lastY: number }, wheel: 0, painted: -1 })
  const valuesRef = React.useRef(values)
  React.useLayoutEffect(() => { valuesRef.current = values })
  const formatRef = React.useRef(format)
  React.useLayoutEffect(() => { formatRef.current = format })

  const commit = React.useCallback((i: number) => {
    const n = clamp(Math.round(i), 0, valuesRef.current.length - 1)
    const v = valuesRef.current[n]
    st.current.pos.target = n
    if (!controlled) setInner(v)
    if (v !== current) onValueChange?.(v)
    getRenderer().schedule()
  }, [controlled, current, onValueChange])


  const paint = () => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (c.width !== Math.round(width * dpr)) { c.width = Math.round(width * dpr); c.height = Math.round(height * dpr) }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = plate
    ctx.fillRect(0, 0, width, height)
    // Drum shading: lighter in the middle, curving into shadow top and bottom like a cylinder.
    const shade = ctx.createLinearGradient(0, 0, 0, height)
    shade.addColorStop(0, 'rgba(31,42,51,0.16)')
    shade.addColorStop(0.28, 'rgba(255,255,255,0.0)')
    shade.addColorStop(0.5, 'rgba(255,255,255,0.35)')
    shade.addColorStop(0.72, 'rgba(255,255,255,0.0)')
    shade.addColorStop(1, 'rgba(31,42,51,0.16)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, width, height)
    const pos = st.current.pos.x
    const R = rowHeight / ROW_ANGLE
    const mid = height / 2
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const vs = valuesRef.current
    const from = Math.max(0, Math.floor(pos - rows))
    const to = Math.min(vs.length - 1, Math.ceil(pos + rows))
    for (let i = from; i <= to; i++) {
      const a = (i - pos) * ROW_ANGLE
      if (Math.abs(a) > 1.45) continue
      const y = mid + Math.sin(a) * R * 0.98
      const sy = Math.cos(a)
      const fade = clamp(1 - Math.abs(a) / 1.45, 0, 1)
      ctx.save()
      ctx.translate(width / 2, y)
      ctx.scale(1, Math.max(sy, 0.05))
      ctx.globalAlpha = 0.22 + fade * 0.78
      ctx.fillStyle = ink
      const near = Math.abs(i - pos) < 0.5
      ctx.font = `${near ? 600 : 500} ${Math.round(rowHeight * 0.52)}px ${getComputedStyle(c).fontFamily}`
      ctx.fillText(formatRef.current(vs[i]), 0, 1)
      ctx.restore()
    }
    st.current.painted = pos
    backRef.current?.invalidate()
    lens.current?.invalidate()
  }

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (!s.drag) {
      if (getCapabilities().reducedMotion) snapSpring(s.pos)
      else moving = stepSpring(s.pos, dt)
    }
    if (s.painted !== s.pos.x) paint()
    return moving
  })
  React.useEffect(() => { if (!st.current.drag) { st.current.pos.target = index; wake() } }, [index]) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const r = getRenderer()
    backRef.current = r.supported ? r.registerBackdrop({ el: c, source: c }) : null
    paint()
    document.fonts?.ready.then(paint)
    return () => { backRef.current?.dispose(); backRef.current = null }
  }, [width, height, plate, ink]) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => { paint() }, [values]) // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }
    let next: number | null = null
    if (e.key in map) next = index + map[e.key]
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = values.length - 1
    if (next !== null) { e.preventDefault(); commit(next); wake() }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    st.current.drag = { y: e.clientY, pos: st.current.pos.x, t: performance.now(), v: 0, lastY: e.clientY }
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = st.current.drag
    if (!d) return
    const now = performance.now()
    const dy = e.clientY - d.lastY
    const dtm = Math.max(1, now - d.t)
    d.v = d.v * 0.6 + (dy / dtm) * 0.4
    d.t = now
    d.lastY = e.clientY
    const p = d.pos - (e.clientY - d.y) / rowHeight
    const max = values.length - 1
    // Rubber-band past the ends.
    const over = p < 0 ? p : p > max ? p - max : 0
    st.current.pos.x = clamp(p, 0, max) + over * 0.3
    st.current.pos.v = 0
    paint()
  }
  const onPointerUp = () => {
    const d = st.current.drag
    if (!d) return
    st.current.drag = null
    const moved = Math.abs(d.lastY - d.y)
    const projected = st.current.pos.x - (d.v * 260) / rowHeight
    commit(moved < 3 ? index : projected)
    st.current.pos.v = (-d.v * 1000) / rowHeight * 0.4
    wake()
  }
  const onWheel = (e: React.WheelEvent) => {
    const s = st.current
    s.wheel += e.deltaY
    if (Math.abs(s.wheel) >= 30) {
      const steps = Math.trunc(s.wheel / 30)
      s.wheel -= steps * 30
      commit(index + steps)
      wake()
    }
  }

  React.useEffect(() => {
    // Keep the page from scrolling while the wheel turns the picker.
    const c = canvasRef.current?.parentElement
    if (!c) return
    const stop = (e: WheelEvent) => e.preventDefault()
    c.addEventListener('wheel', stop, { passive: false })
    return () => c.removeEventListener('wheel', stop)
  }, [])

  const numeric = typeof current === 'number'
  return (
    <div
      role="spinbutton"
      tabIndex={0}
      aria-valuenow={numeric ? (current as number) : index}
      aria-valuetext={format(current)}
      aria-valuemin={numeric ? (values[0] as number) : 0}
      aria-valuemax={numeric ? (values[values.length - 1] as number) : values.length - 1}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      className={cn('relative cursor-ns-resize touch-none select-none overflow-hidden rounded-[22px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.6),0_10px_24px_-14px_rgb(20_32_42/0.45)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--glass-focus)]', className)}
      style={{ width, height }}
      data-slot="picker"
      {...aria}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" style={{ fontFamily: 'var(--font-[family-name:var(--glass-font-display)], inherit)' }} />
      <Surface
        glassRef={lens}
        aria-hidden="true"
        radius={16}
        pad={18}
        material={{ base: 'clear', tint: [1, 1, 1, 0.06], refraction: 9, bevel: 10, magnify: 1.42, chroma: 0.18, shadow: 0.14, shadowBlur: 10, shadowY: 3 }}
        className="pointer-events-none absolute left-1.5 right-1.5"
        style={{ top: height / 2 - rowHeight / 2 - 3, height: rowHeight + 6 }}
      />
    </div>
  )
}
