/**
 * Meniscus renderer: one WebGL2 context for every glass surface on the page.
 *
 * Each surface owns a small 2D <canvas> behind its content. The shared GL context draws the
 * surface's lens into its own (offscreen) canvas and copies the result across, so a page can hold
 * dozens of surfaces without hitting the browser's context limit.
 *
 * Glass bends a *backdrop*: any canvas, image or video registered with `registerBackdrop`
 * (see <GlassBackdrop>). A surface uses the most specific backdrop under its centre. With none under
 * it, the surface paints the page beneath it into a canvas (dom-snapshot) and bends that, so glass
 * over plain page content still refracts what is really there.
 *
 * Cost model: one requestAnimationFrame loop drives both motion (tickers) and drawing. A surface is
 * redrawn only when its shape, its backdrop, the pointer light or the page scroll changed. When
 * nothing moves the loop stops completely.
 */
import { FRAG, VERT } from './shader'
import type { Material } from './materials'
import { decideTintWorstCase, type TintDecision } from './contrast'
import { drawDom } from './dom-snapshot'

export type Box = { cx: number; cy: number; hx: number; hy: number; r: number }
export type Shape = Box & {
  /** A second box melted into the body (k = softness of the bridge, px). */
  blob?: (Box & { k: number }) | null
  /** 0–1 visibility, for materialising in and out. */
  alpha?: number
  /** 0–1 pressed amount (deepens the bend, tightens the shadow). */
  press?: number
}

export type SurfaceSpec = {
  /** Element that anchors the canvas (element mode) or receives the light (viewport mode). */
  el: HTMLElement
  canvas: HTMLCanvasElement
  /** element: canvas sits behind `el` with `pad` px of bleed. viewport: canvas covers the viewport. */
  mode: 'element' | 'viewport'
  pad: number
  /** Returns the shape in canvas css px. `w`/`h` are the element's css size. */
  shape: (w: number, h: number) => Shape | null
  material: () => Material
  /** Keep text on this glass readable by adapting the tint. */
  adaptive?: boolean
  onTint?: (d: TintDecision) => void
  onBackdrop?: (has: boolean) => void
  /** Let glass placed on top of this surface bend it (glass on glass). */
  provides?: boolean
  /** With no backdrop under it, bend a picture of the page beneath (default true). */
  page?: boolean
}

type BackdropSource = HTMLCanvasElement | HTMLImageElement | HTMLVideoElement

export type BackdropSpec = {
  /** The element whose on-screen rect the source covers. */
  el: HTMLElement
  source: BackdropSource
}

type SurfaceState = {
  spec: SurfaceSpec
  ctx: CanvasRenderingContext2D | null
  visible: boolean
  dirty: boolean
  lit: boolean
  hasBack: boolean | null
  backVersion: number
  back: BackdropState | null
  tint: TintDecision | null
  tintAt: number
  provided: BackdropState | null
  backDrawnAt: number
  /** The page painted under this surface, when no backdrop is registered there. */
  page: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; key: string; at: number; state: BackdropState } | null
}

type BackdropState = {
  spec: BackdropSpec
  tex: WebGLTexture | null
  version: number
  uploaded: number
  texW: number
  texH: number
  rect: DOMRect | null
  /** Set when this backdrop is another glass surface's canvas. */
  owner?: SurfaceState
  small: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; data: Uint8ClampedArray | null; version: number; at: number }
}

type Ticker = (dt: number) => boolean
type Rgb = [number, number, number]

const UNIFORMS = [
  'uRes', 'uDpr', 'uBody', 'uRadius', 'uBlob', 'uBlobRK', 'uTex', 'uHasTex', 'uOrigin', 'uBack', 'uLod', 'uFrostPx',
  'uBackFill', 'uRefract', 'uBevel', 'uMag', 'uChroma', 'uTint', 'uRim', 'uSpec', 'uLight', 'uLightOn', 'uShadow', 'uAlpha', 'uPress',
] as const
type UniformName = (typeof UNIFORMS)[number]

export type RendererStats = { frames: number; draws: number; lastFrameMs: number; surfaces: number; backdrops: number; running: boolean; webgl: boolean }

/** The colour the page is painted on (body, else html, else white). */
function pageColor() {
  for (const el of [document.body, document.documentElement]) {
    const c = getComputedStyle(el).backgroundColor
    if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c
  }
  return '#ffffff'
}

class Renderer {
  supported = false
  private canvas: HTMLCanvasElement | null = null
  private gl: WebGL2RenderingContext | null = null
  private prog: WebGLProgram | null = null
  private u = {} as Record<UniformName, WebGLUniformLocation | null>
  private emptyTex: WebGLTexture | null = null
  private surfaces = new Map<SurfaceSpec, SurfaceState>()
  private backdrops = new Map<BackdropSpec, BackdropState>()
  private tickers = new Set<Ticker>()
  private io: IntersectionObserver | null = null
  private raf = 0
  private last = 0
  private globalDirty = true
  private lightDirty = false
  private pointer = { x: -1e4, y: -1e4 }
  /** Debug: slow motion for inspecting animations (1 = real time). */
  timeScale = 1
  private listening = false
  stats: RendererStats = { frames: 0, draws: 0, lastFrameMs: 0, surfaces: 0, backdrops: 0, running: false, webgl: false }

  constructor() {
    if (typeof window === 'undefined') return
    this.initGL()
    const w = window as unknown as { __meniscus?: Renderer; __MENISCUS_DEBUG__?: boolean }
    const dev = typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production'
    if (w.__MENISCUS_DEBUG__ || dev) w.__meniscus = this
  }

  private supportListeners = new Set<() => void>()
  /** Called when WebGL support changes (context lost or restored). */
  onSupportChange(fn: () => void) {
    this.supportListeners.add(fn)
    return () => { this.supportListeners.delete(fn) }
  }
  private emitSupport() { this.supportListeners.forEach((f) => f()) }

  // ---------- setup ----------
  private initGL(existing?: HTMLCanvasElement) {
    const canvas = existing ?? document.createElement('canvas')
    if (!existing) { canvas.width = 512; canvas.height = 512 }
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false })
    if (!gl) return
    const prog = this.compile(gl)
    if (!prog) return
    this.canvas = canvas
    this.gl = gl
    this.prog = prog
    gl.useProgram(prog)
    for (const n of UNIFORMS) this.u[n] = gl.getUniformLocation(prog, n)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    gl.disable(gl.BLEND)
    gl.uniform1i(this.u.uTex, 0)
    this.emptyTex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, this.emptyTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]))
    if (!existing) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault()
        this.gl = null
        this.supported = false
        this.stats.webgl = false
        for (const b of this.backdrops.values()) { b.tex = null; b.uploaded = -1 }
        this.emitSupport() // surfaces drop to the CSS tier
      })
      canvas.addEventListener('webglcontextrestored', () => {
        this.initGL(canvas)
        this.emitSupport()
        this.invalidateAll()
      })
    }
    this.supported = true
    this.stats.webgl = true
  }

  private compile(gl: WebGL2RenderingContext): WebGLProgram | null {
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('[meniscus] shader:', gl.getShaderInfoLog(s))
        return null
      }
      return s
    }
    const v = sh(gl.VERTEX_SHADER, VERT)
    const f = sh(gl.FRAGMENT_SHADER, FRAG)
    if (!v || !f) return null
    const p = gl.createProgram()!
    gl.attachShader(p, v)
    gl.attachShader(p, f)
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('[meniscus] link:', gl.getProgramInfoLog(p))
      return null
    }
    return p
  }

  private listen() {
    if (this.listening) return
    this.listening = true
    const dirty = () => { this.globalDirty = true; this.schedule() }
    window.addEventListener('scroll', dirty, { passive: true, capture: true })
    window.addEventListener('resize', dirty, { passive: true })
    window.addEventListener('pointermove', (e) => {
      this.pointer.x = e.clientX
      this.pointer.y = e.clientY
      this.lightDirty = true
      this.schedule()
    }, { passive: true })
    document.addEventListener('pointerleave', () => { this.pointer.x = -1e4; this.lightDirty = true; this.schedule() })
    this.io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        for (const s of this.surfaces.values()) {
          if (s.spec.el === en.target) { s.visible = en.isIntersecting; s.dirty = true }
        }
      }
      this.schedule()
    }, { rootMargin: '160px' })
  }

  // ---------- public API ----------
  registerSurface(spec: SurfaceSpec) {
    this.listen()
    const st: SurfaceState = {
      spec, ctx: spec.canvas.getContext('2d'), visible: spec.mode === 'viewport', dirty: true, lit: false,
      hasBack: null, backVersion: -1, back: null, tint: null, tintAt: 0, provided: null, backDrawnAt: 0, page: null,
    }
    if (spec.provides) { st.provided = this.makeBackdrop({ el: spec.canvas, source: spec.canvas }); st.provided.owner = st }
    this.surfaces.set(spec, st)
    if (spec.mode === 'element') this.io?.observe(spec.el)
    this.stats.surfaces = this.surfaces.size
    this.schedule()
    return {
      invalidate: () => { st.dirty = true; this.schedule() },
      dispose: () => {
        if (st.provided) { if (st.provided.tex && this.gl) this.gl.deleteTexture(st.provided.tex); this.backdrops.delete(st.provided.spec) }
        if (st.page?.state.tex && this.gl) this.gl.deleteTexture(st.page.state.tex)
        this.surfaces.delete(spec)
        if (spec.mode === 'element') this.io?.unobserve(spec.el)
        this.stats.surfaces = this.surfaces.size
      },
    }
  }

  private makeBackdrop(spec: BackdropSpec): BackdropState {
    const sc = document.createElement('canvas')
    sc.width = 48
    sc.height = 32
    const st: BackdropState = {
      spec, tex: null, version: 0, uploaded: -1, texW: 0, texH: 0, rect: null,
      small: { canvas: sc, ctx: sc.getContext('2d', { willReadFrequently: true })!, data: null, version: -1, at: 0 },
    }
    this.backdrops.set(spec, st)
    return st
  }

  registerBackdrop(spec: BackdropSpec) {
    this.listen()
    const sc = document.createElement('canvas')
    sc.width = 48
    sc.height = 32
    const st: BackdropState = {
      spec, tex: null, version: 0, uploaded: -1, texW: 0, texH: 0, rect: null,
      small: { canvas: sc, ctx: sc.getContext('2d', { willReadFrequently: true })!, data: null, version: -1, at: 0 },
    }
    this.backdrops.set(spec, st)
    this.stats.backdrops = this.backdrops.size
    this.invalidateAll()
    return {
      /** Call after the source's pixels changed. */
      invalidate: () => { st.version++; this.schedule() },
      dispose: () => {
        if (st.tex && this.gl) this.gl.deleteTexture(st.tex)
        this.backdrops.delete(spec)
        this.stats.backdrops = this.backdrops.size
        this.invalidateAll()
      },
    }
  }

  /** Runs `fn(dt)` every frame while it returns true. Re-add (or call `schedule`) to wake it. */
  addTicker(fn: Ticker) {
    this.tickers.add(fn)
    this.schedule()
    return () => { this.tickers.delete(fn) }
  }

  invalidateAll() {
    this.globalDirty = true
    this.schedule()
  }

  /** True while tickers run; invalidations then join the current frame instead of scheduling one. */
  private inTick = false

  schedule() {
    if (typeof window === 'undefined' || this.raf || this.inTick) return
    this.raf = requestAnimationFrame(this.tick)
    this.stats.running = true
    if (!this.last) this.last = performance.now()
  }

  // ---------- loop ----------
  private tick = (now: number) => {
    this.raf = 0
    const t0 = performance.now()
    const dt = Math.min(Math.max((now - this.last) / 1000, 0), 1 / 20) * this.timeScale
    this.last = now
    let alive = false
    this.inTick = true
    for (const fn of this.tickers) {
      try { if (fn(dt)) alive = true } catch (e) { console.error(e) }
    }
    this.inTick = false
    if (this.gl) this.draw()
    this.globalDirty = false
    this.lightDirty = false
    this.stats.frames++
    this.stats.lastFrameMs = performance.now() - t0
    if (alive) this.schedule()
    else { this.stats.running = false; this.last = 0 }
  }

  /**
   * The page under a surface, painted into the surface's own canvas (dom-snapshot) and used as its
   * backdrop. Repainted when the region or the scroll moves (at most every 32 ms) or an image loads.
   */
  private pageBackdrop(s: SurfaceState, x: number, y: number, w: number, h: number): BackdropState | null {
    if (w < 2 || h < 2 || typeof document === 'undefined') return null
    let p = s.page
    if (!p) {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return null
      const sc = document.createElement('canvas')
      sc.width = 48
      sc.height = 32
      p = s.page = {
        canvas, ctx, key: '', at: 0,
        state: {
          spec: { el: s.spec.el, source: canvas }, tex: null, version: 0, uploaded: -1, texW: 0, texH: 0, rect: null,
          small: { canvas: sc, ctx: sc.getContext('2d', { willReadFrequently: true })!, data: null, version: -1, at: 0 },
        },
      }
    }
    const key = `${Math.round(x)}:${Math.round(y)}:${Math.round(w)}:${Math.round(h)}:${Math.round(scrollX)}:${Math.round(scrollY)}`
    const now = performance.now()
    if (key !== p.key) {
      if (p.key && now - p.at < 32) { s.dirty = true; this.schedule(); return p.state.rect ? p.state : null }
      const page = p
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = Math.max(1, Math.ceil(w * dpr))
      const H = Math.max(1, Math.ceil(h * dpr))
      if (page.canvas.width !== W || page.canvas.height !== H) { page.canvas.width = W; page.canvas.height = H }
      const ctx = page.ctx
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = pageColor()
      ctx.fillRect(0, 0, W, H)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      try {
        drawDom(ctx, document.body, {
          origin: { left: x, top: y },
          region: { left: x, top: y, right: x + w, bottom: y + h },
          // Not the glass itself (nor anything marked to stay out): it bends what is behind it.
          skip: (el) => el === s.spec.el || el.hasAttribute('data-glass-skip'),
          onStale: () => { page.key = ''; s.dirty = true; this.schedule() },
        })
      } catch { /* a page it cannot paint: keep what there is */ }
      page.key = key
      page.at = now
      page.state.rect = new DOMRect(x, y, w, h)
      page.state.version++
    }
    return p.state
  }

  private pickBackdrop(cx: number, cy: number, self: HTMLElement): BackdropState | null {
    let best: BackdropState | null = null
    let bestArea = Infinity
    for (const b of this.backdrops.values()) {
      if (self.contains(b.spec.el)) continue
      if (b.uploaded < 0 && b.version === 0 && b.spec.source instanceof HTMLCanvasElement && b.spec.source.width <= 1) continue
      const r = b.rect
      if (!r || r.width < 2 || r.height < 2) continue
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) {
        const a = r.width * r.height
        if (a < bestArea) { best = b; bestArea = a }
      }
    }
    return best
  }

  private upload(b: BackdropState) {
    const gl = this.gl!
    const src = b.spec.source
    const w = src instanceof HTMLVideoElement ? src.videoWidth : src instanceof HTMLImageElement ? src.naturalWidth : src.width
    const h = src instanceof HTMLVideoElement ? src.videoHeight : src instanceof HTMLImageElement ? src.naturalHeight : src.height
    if (!w || !h) return false
    if (!b.tex) b.tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, b.tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
    } catch {
      return false
    }
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    b.texW = w
    b.texH = h
    b.uploaded = b.version
    return true
  }

  /** Average colour of the backdrop under a viewport rect, from a tiny cached copy. */
  private averageUnder(b: BackdropState, x: number, y: number, w: number, h: number): [number, number, number] | null {
    return this.sampleUnder(b, x, y, w, h)?.avg ?? null
  }

  /** Average, darkest and lightest colour of the backdrop under a viewport rect. */
  private sampleUnder(b: BackdropState, x: number, y: number, w: number, h: number): { avg: Rgb; darkest: Rgb; lightest: Rgb } | null {
    const sm = b.small
    const now = performance.now()
    if (sm.version !== b.version && now - sm.at > 180) {
      try {
        sm.ctx.clearRect(0, 0, 48, 32)
        sm.ctx.drawImage(b.spec.source, 0, 0, 48, 32)
        sm.data = sm.ctx.getImageData(0, 0, 48, 32).data
        sm.version = b.version
        sm.at = now
      } catch { return null }
    }
    const r = b.rect
    if (!sm.data || !r) return null
    const x0 = Math.max(0, Math.floor(((x - r.left) / r.width) * 48))
    const x1 = Math.min(47, Math.ceil(((x + w - r.left) / r.width) * 48))
    const y0 = Math.max(0, Math.floor(((y - r.top) / r.height) * 32))
    const y1 = Math.min(31, Math.ceil(((y + h - r.top) / r.height) * 32))
    let R = 0, G = 0, B = 0, n = 0
    let lo = Infinity, hi = -Infinity
    let darkest: Rgb = [0, 0, 0], lightest: Rgb = [1, 1, 1]
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const k = (j * 48 + i) * 4
      const r = sm.data[k], g = sm.data[k + 1], bl = sm.data[k + 2]
      R += r; G += g; B += bl; n++
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * bl
      if (l < lo) { lo = l; darkest = [r / 255, g / 255, bl / 255] }
      if (l > hi) { hi = l; lightest = [r / 255, g / 255, bl / 255] }
    }
    return n ? { avg: [R / n / 255, G / n / 255, B / n / 255], darkest, lightest } : null
  }

  private draw() {
    const gl = this.gl!
    const vw = window.innerWidth
    const vh = window.innerHeight
    for (const b of this.backdrops.values()) b.rect = b.spec.el.getBoundingClientRect()

    const ordered = [...this.surfaces.values()].sort((a, b) => (a.provided ? 0 : 1) - (b.provided ? 0 : 1))
    for (const s of ordered) {
      const { spec } = s
      if (!s.visible || !s.ctx) continue

      // Where is the canvas, and how big?
      let ox = 0, oy = 0, cssW = vw, cssH = vh, ew = vw, eh = vh
      if (spec.mode === 'element') {
        const r = spec.el.getBoundingClientRect()
        if (r.bottom < -spec.pad - 40 || r.top > vh + spec.pad + 40 || r.right < -spec.pad || r.left > vw + spec.pad) continue
        ew = r.width
        eh = r.height
        ox = r.left - spec.pad
        oy = r.top - spec.pad
        cssW = r.width + spec.pad * 2
        cssH = r.height + spec.pad * 2
      }
      if (cssW < 1 || cssH < 1) continue

      const shape = spec.shape(ew, eh)
      if (!shape) continue
      const scx = ox + shape.cx
      const scy = oy + shape.cy
      let back = this.pickBackdrop(scx, scy, spec.el)
      // No scene under it: bend the page itself (the region the glass covers, plus its bleed).
      if (!back && spec.page !== false) {
        if (spec.mode === 'element') back = this.pageBackdrop(s, ox, oy, cssW, cssH)
        else {
          const m = 32
          const bx = Math.max(0, shape.cx - shape.hx - m)
          const by = Math.max(0, shape.cy - shape.hy - m)
          back = this.pageBackdrop(s, bx, by, Math.min(vw, shape.cx + shape.hx + m) - bx, Math.min(vh, shape.cy + shape.hy + m) - by)
        }
      }

      // Pointer light: only near the surface.
      const px = this.pointer.x - ox
      const py = this.pointer.y - oy
      const dx = Math.max(Math.abs(px - shape.cx) - shape.hx, 0)
      const dy = Math.max(Math.abs(py - shape.cy) - shape.hy, 0)
      const lightOn = Math.max(0, 1 - Math.hypot(dx, dy) / 90)
      const lit = lightOn > 0

      const backChanged = back !== s.back || (back !== null && back.version !== s.backVersion)
      const m0 = spec.material()
      // Frosted glass hides small backdrop changes: refresh it from an animated scene at ~8 Hz.
      const now0 = performance.now()
      const backDue = backChanged && (back !== s.back || m0.frost < 5 || now0 - s.backDrawnAt > 120)
      const needs = s.dirty || this.globalDirty || backDue || (this.lightDirty && (lit || s.lit))
      if (!needs) continue

      if (back && back.uploaded !== back.version) this.upload(back)
      const hasTex = !!back && back.uploaded >= 0 && !!back.tex
      if (s.hasBack !== hasTex) { s.hasBack = hasTex; spec.onBackdrop?.(hasTex) }

      // Device pixel size, capped to keep fill-rate sane.
      // Frosted glass is soft by nature; it does not need full retina resolution.
      let dpr = Math.min(window.devicePixelRatio || 1, m0.frost >= 6 ? 1.5 : 2)
      if (cssW * cssH * dpr * dpr > 4_500_000) dpr = Math.sqrt(4_500_000 / (cssW * cssH))
      const W = Math.max(1, Math.ceil(cssW * dpr))
      const H = Math.max(1, Math.ceil(cssH * dpr))
      if (spec.canvas.width !== W || spec.canvas.height !== H) { spec.canvas.width = W; spec.canvas.height = H }
      this.ensureSize(W, H)

      const m = m0
      let tint = m.tint
      if (spec.adaptive) {
        const now = performance.now()
        if (!s.tint || now - s.tintAt > 200 || backChanged) {
          const smp = hasTex ? this.sampleUnder(back!, scx - shape.hx, scy - shape.hy, shape.hx * 2, shape.hy * 2) : sampleDomBehind(spec.el)
          if (smp) {
            const d = decideTintWorstCase(smp.avg, smp.darkest, smp.lightest, m.tint)
            if (!s.tint || s.tint.ink !== d.ink || Math.abs(s.tint.boost - d.boost) > 0.02) spec.onTint?.(d)
            s.tint = d
            s.tintAt = now
          }
        }
        if (s.tint && s.tint.boost > 0) {
          const to = s.tint.ink === 'dark' ? [1, 1, 1] : [0.05, 0.07, 0.1]
          const a = s.tint.boost
          const ta = m.tint[3]
          const na = ta + (1 - ta) * a
          tint = [0, 1, 2].map((i) => (m.tint[i] * ta * (1 - a) + to[i] * a) / Math.max(na, 1e-4)) as unknown as Material['tint']
          tint[3] = na
        }
      }

      const u = this.u
      gl.viewport(0, 0, W, H)
      gl.uniform2f(u.uRes, W, H)
      gl.uniform1f(u.uDpr, dpr)
      const r = Math.min(shape.r, shape.hx, shape.hy)
      gl.uniform4f(u.uBody, shape.cx, shape.cy, Math.max(shape.hx, 0.5), Math.max(shape.hy, 0.5))
      gl.uniform1f(u.uRadius, Math.max(r, 0))
      if (shape.blob && shape.blob.hx > 0 && shape.blob.hy > 0) {
        const bl = shape.blob
        gl.uniform4f(u.uBlob, bl.cx, bl.cy, bl.hx, bl.hy)
        gl.uniform2f(u.uBlobRK, Math.min(bl.r, bl.hx, bl.hy), bl.k)
      } else {
        gl.uniform4f(u.uBlob, 0, 0, 0, 0)
        gl.uniform2f(u.uBlobRK, 0, 0)
      }
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, hasTex ? back!.tex : this.emptyTex)
      gl.uniform1f(u.uHasTex, hasTex ? 1 : 0)
      gl.uniform2f(u.uOrigin, ox, oy)
      if (hasTex) {
        const br = back!.rect!
        gl.uniform4f(u.uBack, br.left, br.top, br.width, br.height)
        const texelsPerPx = back!.texW / br.width
        gl.uniform1f(u.uLod, Math.log2(Math.max(1, m.frost * texelsPerPx * 0.55)))
      } else {
        gl.uniform4f(u.uBack, 0, 0, 1, 1)
        gl.uniform1f(u.uLod, 0)
      }
      gl.uniform1f(u.uFrostPx, m.frost)
      // Glass on glass: transparent pixels of the lower surface show the scene under it.
      let fill: [number, number, number] = [0.92, 0.94, 0.95]
      const ob = back?.owner?.back
      if (ob) fill = this.averageUnder(ob, scx - shape.hx, scy - shape.hy, shape.hx * 2, shape.hy * 2) ?? fill
      gl.uniform3f(u.uBackFill, fill[0], fill[1], fill[2])
      const minHalf = Math.min(shape.hx, shape.hy)
      // Thicker glass for bigger shapes: bevel and bend grow with size, within limits.
      const sizeK = Math.min(1.9, Math.max(0.55, minHalf / 28))
      gl.uniform1f(u.uRefract, Math.min(m.refraction * sizeK, minHalf * 1.2))
      gl.uniform1f(u.uBevel, Math.min(m.bevel * sizeK, minHalf * 0.95))
      gl.uniform1f(u.uMag, m.magnify)
      gl.uniform1f(u.uChroma, m.frost >= 6 ? 0 : m.chroma)
      gl.uniform4f(u.uTint, tint[0], tint[1], tint[2], tint[3])
      gl.uniform1f(u.uRim, m.rim)
      gl.uniform1f(u.uSpec, m.specular)
      gl.uniform2f(u.uLight, px, py)
      gl.uniform1f(u.uLightOn, lightOn)
      gl.uniform3f(u.uShadow, m.shadow, m.shadowBlur, m.shadowY)
      gl.uniform1f(u.uAlpha, shape.alpha ?? 1)
      gl.uniform1f(u.uPress, shape.press ?? 0)
      // Viewport surfaces (dialogs, popovers) cover the screen but the glass is small: draw and copy
      // only its bounds plus the shadow.
      let bx = 0, by = 0, bw = W, bh = H
      if (spec.mode === 'viewport') {
        const grow = m.shadowBlur * 2 + m.shadowY + 8
        const xs = [shape.cx - shape.hx, shape.cx + shape.hx], ys = [shape.cy - shape.hy, shape.cy + shape.hy]
        if (shape.blob) { xs.push(shape.blob.cx - shape.blob.hx, shape.blob.cx + shape.blob.hx); ys.push(shape.blob.cy - shape.blob.hy, shape.blob.cy + shape.blob.hy) }
        bx = Math.max(0, Math.floor((Math.min(...xs) - grow) * dpr))
        by = Math.max(0, Math.floor((Math.min(...ys) - grow) * dpr))
        bw = Math.min(W, Math.ceil((Math.max(...xs) + grow) * dpr)) - bx
        bh = Math.min(H, Math.ceil((Math.max(...ys) + grow) * dpr)) - by
        gl.enable(gl.SCISSOR_TEST)
        gl.scissor(bx, H - by - bh, Math.max(bw, 0), Math.max(bh, 0))
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (spec.mode === 'viewport') gl.disable(gl.SCISSOR_TEST)

      const cv = this.canvas!
      s.ctx.clearRect(0, 0, W, H)
      if (bw > 0 && bh > 0) s.ctx.drawImage(cv, bx, cv.height - H + by, bw, bh, bx, by, bw, bh)

      if (s.provided) s.provided.version++
      s.backDrawnAt = performance.now()
      s.dirty = false
      s.lit = lit
      s.back = back
      s.backVersion = back ? back.version : -1
      this.stats.draws++
    }
  }

  private ensureSize(w: number, h: number) {
    const c = this.canvas!
    if (c.width >= w && c.height >= h) return
    c.width = Math.max(c.width, Math.ceil(w / 256) * 256)
    c.height = Math.max(c.height, Math.ceil(h / 256) * 256)
  }
}

/** Colours behind an element sampled at five points (for glass over plain DOM). */
function sampleDomBehind(el: HTMLElement): { avg: Rgb; darkest: Rgb; lightest: Rgb } | null {
  const r = el.getBoundingClientRect()
  const pts: [number, number][] = [[0.5, 0.5], [0.15, 0.3], [0.85, 0.3], [0.15, 0.75], [0.85, 0.75]]
  const cols: Rgb[] = []
  for (const [fx, fy] of pts) {
    const x = r.left + r.width * fx
    const y = r.top + r.height * fy
    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) continue
    let found: Rgb | null = null
    for (const node of document.elementsFromPoint(x, y)) {
      if (el.contains(node) || node.closest('[data-glass-canvas]')) continue
      const cs = getComputedStyle(node)
      // An image or gradient we cannot read: assume a mid-tone so the tint errs on the safe side.
      if (cs.backgroundImage && cs.backgroundImage !== 'none') { found = [0.5, 0.5, 0.5]; break }
      if (node instanceof HTMLImageElement || node instanceof HTMLVideoElement || node instanceof HTMLCanvasElement) { found = [0.5, 0.5, 0.5]; break }
      const m = cs.backgroundColor.match(/[\d.]+/g)
      if (m && (m.length < 4 || +m[3] > 0.5)) { found = [+m[0] / 255, +m[1] / 255, +m[2] / 255]; break }
    }
    cols.push(found ?? [1, 1, 1])
  }
  if (!cols.length) return null
  const lum = (c: Rgb) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  const avg = [0, 1, 2].map((i) => cols.reduce((t, c) => t + c[i], 0) / cols.length) as Rgb
  const sorted = [...cols].sort((a, b) => lum(a) - lum(b))
  return { avg, darkest: sorted[0], lightest: sorted[sorted.length - 1] }
}

let instance: Renderer | null = null
export function getRenderer(): Renderer {
  instance ??= new Renderer()
  return instance
}

export type { Renderer }
