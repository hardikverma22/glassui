/**
 * Built-in backdrop scenes, drawn with Canvas2D. Glass needs something with detail behind it to
 * bend; these are calm, light "Meniscus" scenes with enough structure (lines, edges, colour) for the
 * refraction to read. Each scene is a pure function of size and time.
 */
export type SceneDraw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void
export type SceneDef = { draw: SceneDraw; animated: boolean; fps?: number; resolution?: number }

const TAU = Math.PI * 2

function softEllipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, alpha: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, ry / rx)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, TAU)
  ctx.fill()
  ctx.restore()
}

function hill(ctx: CanvasRenderingContext2D, w: number, h: number, base: number, amp: number, freq: number, phase: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w + 8; x += 8) {
    const y = base + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase * 1.7) * amp * 0.35
    ctx.lineTo(x, y)
  }
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()
}

/** Morning sky: soft gradient, low sun, drifting clouds, layered hills. */
const sky: SceneDraw = (ctx, w, h, t) => {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#9fbfd6')
  g.addColorStop(0.42, '#c9dbe6')
  g.addColorStop(0.72, '#f1ddd0')
  g.addColorStop(1, '#e8cfbf')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  softEllipse(ctx, w * 0.7, h * 0.66, Math.max(w, h) * 0.32, Math.max(w, h) * 0.32, '#fff4e4', 0.95)
  softEllipse(ctx, w * 0.7, h * 0.66, Math.max(w, h) * 0.08, Math.max(w, h) * 0.08, '#fffaf2', 1)
  const drift = t * 6
  const clouds = [
    [0.12, 0.2, 0.26, 0.05, 0.9], [0.55, 0.13, 0.2, 0.04, 0.8], [0.34, 0.36, 0.34, 0.06, 0.55],
    [0.86, 0.3, 0.22, 0.045, 0.7], [0.02, 0.46, 0.18, 0.035, 0.5],
  ]
  for (const [x, y, rx, ry, a] of clouds) {
    const cx = (((x * w + drift * (0.6 + y)) % (w * 1.4)) + w * 1.4) % (w * 1.4) - w * 0.2
    softEllipse(ctx, cx, y * h, rx * w, ry * h * 2.2, '#ffffff', a)
    softEllipse(ctx, cx + rx * w * 0.35, y * h - ry * h * 0.6, rx * w * 0.55, ry * h * 1.6, '#ffffff', a * 0.8)
  }
  hill(ctx, w, h, h * 0.74, h * 0.035, 0.004, 0.6, 'rgba(126,152,170,0.55)')
  hill(ctx, w, h, h * 0.8, h * 0.03, 0.006, 2.1, 'rgba(98,126,146,0.75)')
  hill(ctx, w, h, h * 0.87, h * 0.02, 0.009, 4.2, '#4f6b7d')
}

/** Calm lake at dawn with moving ripples. */
const lake: SceneDraw = (ctx, w, h, t) => {
  const horizon = h * 0.52
  const g = ctx.createLinearGradient(0, 0, 0, horizon)
  g.addColorStop(0, '#b7cbd9')
  g.addColorStop(1, '#f2dccb')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, horizon)
  softEllipse(ctx, w * 0.3, horizon - h * 0.04, w * 0.18, w * 0.18, '#fff3e2', 0.95)
  hill(ctx, w, horizon + 2, horizon - h * 0.06, h * 0.03, 0.005, 1.3, '#6f8c9f')
  const wg = ctx.createLinearGradient(0, horizon, 0, h)
  wg.addColorStop(0, '#d9c8bd')
  wg.addColorStop(1, '#5d7d91')
  ctx.fillStyle = wg
  ctx.fillRect(0, horizon, w, h - horizon)
  // reflection of the sun
  softEllipse(ctx, w * 0.3, horizon + h * 0.12, w * 0.07, h * 0.18, '#fff1dc', 0.7)
  ctx.lineCap = 'round'
  for (let i = 0; i < 46; i++) {
    const k = i / 46
    const y = horizon + 6 + k * k * (h - horizon)
    const len = w * (0.05 + k * 0.22)
    const x = ((i * 137.5) % 1) * w + Math.sin(t * 0.6 + i) * 14 * (0.3 + k)
    const xx = (((i * 0.618) % 1) * w * 1.2 + Math.sin(t * 0.4 + i * 1.7) * 20) - w * 0.1
    ctx.strokeStyle = `rgba(255,255,255,${0.12 + k * 0.22})`
    ctx.lineWidth = 1 + k * 2.5
    ctx.beginPath()
    ctx.moveTo(xx + (x % 7), y)
    ctx.lineTo(xx + len, y + Math.sin(t + i) * 0.8)
    ctx.stroke()
  }
}

/** Rain on a window: blurred street bokeh behind slow streaks and beads. */
const rain: SceneDraw = (ctx, w, h, t) => {
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#7f97a8')
  g.addColorStop(1, '#c9b8ae')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const lights = ['#ffd9a8', '#ffe9c9', '#bfe0ee', '#f6b9a5', '#ffffff']
  for (let i = 0; i < 26; i++) {
    const x = ((i * 0.37) % 1) * w
    const y = h * 0.35 + ((i * 0.53) % 1) * h * 0.5
    const r = 18 + ((i * 0.71) % 1) * 46
    softEllipse(ctx, x, y, r, r, lights[i % lights.length], 0.55)
  }
  for (let i = 0; i < 70; i++) {
    const x = ((i * 0.6180339) % 1) * w
    const speed = 8 + ((i * 0.29) % 1) * 22
    const y = ((((i * 0.414) % 1) * h + t * speed) % (h + 60)) - 30
    const len = 10 + ((i * 0.9) % 1) * 26
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 1.5, y + len)
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.4)'
    ctx.beginPath()
    ctx.arc(x + 1.5, y + len, 2.2, 0, TAU)
    ctx.fill()
  }
}

/**
 * Neutral stage for previews and docs: misty gradient, a fine grid, soft colour fields and a few
 * crisp marks, so you can see exactly how the glass bends what is behind it.
 */
const stage: SceneDraw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#e2e9ee')
  g.addColorStop(1, '#eeeae5')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const m = Math.max(w, h)
  softEllipse(ctx, w * 0.18, h * 0.22, m * 0.34, m * 0.34, '#a6c6dc', 0.8)
  softEllipse(ctx, w * 0.86, h * 0.82, m * 0.36, m * 0.36, '#f1c3ae', 0.75)
  softEllipse(ctx, w * 0.62, h * 0.12, m * 0.18, m * 0.18, '#c4e4d6', 0.6)
  // Ripples: fine concentric rings, the kind a drop leaves on still water.
  const cx = w * 0.5, cy = h * 0.5
  for (let r = 18; r < m; r += 16) {
    ctx.strokeStyle = `rgba(31,42,51,${Math.max(0, 0.075 - r / m * 0.05)})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.ellipse(cx, cy, r * 1.6, r, 0, 0, TAU)
    ctx.stroke()
  }
}

/** Dusk: a deep evening sky with a low warm band, for glass on dark backgrounds. */
const dusk: SceneDraw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#1d2a3a')
  g.addColorStop(0.55, '#3b4a63')
  g.addColorStop(0.8, '#a9786a')
  g.addColorStop(1, '#2a3444')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  softEllipse(ctx, w * 0.3, h * 0.78, Math.max(w, h) * 0.3, Math.max(w, h) * 0.18, '#e9a27d', 0.55)
  softEllipse(ctx, w * 0.75, h * 0.25, Math.max(w, h) * 0.25, Math.max(w, h) * 0.25, '#5a6f9a', 0.5)
  hill(ctx, w, h, h * 0.84, h * 0.025, 0.007, 1.4, '#1a2230')
}

/** Still dawn: a quiet, static horizon. */
const dawn: SceneDraw = (ctx, w, h) => {
  sky(ctx, w, h, 0)
}

/** Paper: warm light with fine diagonal hatching and two soft colour fields. */
const paper: SceneDraw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#eef0ee')
  g.addColorStop(1, '#e6e9ec')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  softEllipse(ctx, w * 0.75, h * 0.25, Math.max(w, h) * 0.3, Math.max(w, h) * 0.3, '#bfe0d2', 0.75)
  softEllipse(ctx, w * 0.25, h * 0.8, Math.max(w, h) * 0.3, Math.max(w, h) * 0.3, '#a9c9de', 0.7)
  ctx.strokeStyle = 'rgba(31,42,51,0.07)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = -h; x < w; x += 14) { ctx.moveTo(x, h); ctx.lineTo(x + h, 0) }
  ctx.stroke()
}

/**
 * Studio: a light drafting grid with crisp colour shapes. Glass is only visibly glass when there is
 * detail behind it to bend; this scene gives every edge something to refract.
 */
const studio: SceneDraw = (ctx, w, h) => {
  ctx.fillStyle = '#eef1f4'
  ctx.fillRect(0, 0, w, h)
  // Colour runs through the middle, where components sit, so the glass always has colour to bend.
  const m = Math.max(w, h)
  softEllipse(ctx, w * 0.3, h * 0.5, m * 0.26, m * 0.15, '#8fbfe0', 0.75)
  softEllipse(ctx, w * 0.72, h * 0.46, m * 0.24, m * 0.14, '#f2b393', 0.7)
  softEllipse(ctx, w * 0.5, h * 0.62, m * 0.2, m * 0.1, '#a8dcc4', 0.6)
  softEllipse(ctx, w * 0.5, h * 0.32, m * 0.16, m * 0.08, '#c9b8ea', 0.5)
  const step = 24
  const ox = (w / 2) % step
  const oy = (h / 2) % step
  ctx.lineWidth = 1
  for (let i = 0, x = ox; x < w; x += step, i++) {
    ctx.strokeStyle = (i + Math.round((w / 2 - ox) / step)) % 4 === 0 ? 'rgba(31,42,51,0.16)' : 'rgba(31,42,51,0.07)'
    ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, h); ctx.stroke()
  }
  for (let j = 0, y = oy; y < h; y += step, j++) {
    ctx.strokeStyle = (j + Math.round((h / 2 - oy) / step)) % 4 === 0 ? 'rgba(31,42,51,0.16)' : 'rgba(31,42,51,0.07)'
    ctx.beginPath(); ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(w, Math.round(y) + 0.5); ctx.stroke()
  }
  // A few crisp shapes, placed relative to the centre so they sit around whatever is on top.
  const shapes: [number, number, number, string, 'c' | 's'][] = [
    [-0.36, -0.28, 26, '#2f6f96', 'c'], [0.34, -0.3, 20, '#e08a5c', 's'], [-0.3, 0.3, 18, '#2f8f6a', 's'],
    [0.38, 0.26, 24, '#6b4fa3', 'c'], [0.05, -0.38, 12, '#d9a62b', 'c'], [-0.06, 0.4, 14, '#c44d5c', 'c'],
  ]
  for (const [fx, fy, r, c, k] of shapes) {
    const x = w / 2 + fx * w
    const y = h / 2 + fy * h
    ctx.fillStyle = c
    ctx.beginPath()
    if (k === 'c') ctx.arc(x, y, r, 0, TAU)
    else ctx.roundRect(x - r, y - r, r * 2, r * 2, r * 0.35)
    ctx.fill()
  }
}

export const scenes = {
  studio: { draw: studio, animated: false, resolution: 2 },
  sky: { draw: sky, animated: true, fps: 24, resolution: 0.5 },
  lake: { draw: lake, animated: true, fps: 24, resolution: 0.6 },
  rain: { draw: rain, animated: true, fps: 24, resolution: 0.6 },
  stage: { draw: stage, animated: false, resolution: 2 },
  dawn: { draw: dawn, animated: false, resolution: 1.5 },
  dusk: { draw: dusk, animated: false, resolution: 1.5 },
  paper: { draw: paper, animated: false, resolution: 2 },
} satisfies Record<string, SceneDef>

export type SceneName = keyof typeof scenes
