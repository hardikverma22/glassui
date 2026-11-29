// Four fictional alpine lakes, each with a shoreline, a depth profile and three sensor buoys.
// Everything is generated from a seed, so the server and the browser agree on every number.

export type Buoy = { id: string; name: string; theta: number; depth: number; /** Last hour it reported, if it went quiet. */ lastHour?: number }
export type Lake = {
  id: string
  name: string
  region: string
  elevation: number // m
  maxDepth: number // m
  area: number // km²
  /** Shoreline harmonics: amplitude and phase for frequencies 2..6. */
  shore: [number, number][]
  /** Where the deepest point sits, as a fraction of the radius. */
  deep: [number, number]
  buoys: Buoy[]
  seed: number
}

export const LAKES: Lake[] = [
  {
    id: 'ellery', name: 'Ellery Tarn', region: 'Cairn Valley', elevation: 2140, maxDepth: 38, area: 1.42, seed: 3,
    shore: [[0.16, 0.4], [0.07, 2.1], [0.05, 0.9], [0.025, 4.0], [0.015, 1.2]], deep: [0.18, -0.12],
    buoys: [
      { id: 'e1', name: 'North inlet', theta: -1.9, depth: 0.22 },
      { id: 'e2', name: 'Deep station', theta: 0.2, depth: 0.78 },
      { id: 'e3', name: 'Reed bay', theta: 2.3, depth: 0.35 },
    ],
  },
  {
    id: 'hollin', name: 'Hollin Water', region: 'Upper Hollin', elevation: 1875, maxDepth: 61, area: 3.08, seed: 11,
    shore: [[0.28, 1.3], [0.05, 0.2], [0.08, 2.9], [0.03, 0.4], [0.02, 3.3]], deep: [-0.22, 0.05],
    buoys: [
      { id: 'h1', name: 'Boathouse', theta: 2.8, depth: 0.25 },
      { id: 'h2', name: 'Mid basin', theta: -0.4, depth: 0.7 },
      { id: 'h3', name: 'East arm', theta: 0.5, depth: 0.32 },
    ],
  },
  {
    id: 'scarth', name: 'Scarth Pool', region: 'Scarth Ridge', elevation: 2395, maxDepth: 22, area: 0.61, seed: 23,
    shore: [[0.09, 2.6], [0.12, 0.7], [0.04, 1.8], [0.035, 5.1], [0.02, 0.3]], deep: [0.05, 0.2],
    buoys: [
      { id: 's1', name: 'Scree edge', theta: -2.4, depth: 0.3, lastHour: 2 },
      { id: 's2', name: 'Centre', theta: 1.0, depth: 0.82 },
      { id: 's3', name: 'Outflow', theta: 2.5, depth: 0.2 },
    ],
  },
  {
    id: 'mirelow', name: 'Mirelow', region: 'Mirelow Moss', elevation: 1620, maxDepth: 14, area: 2.2, seed: 41,
    shore: [[0.2, 3.4], [0.1, 1.5], [0.06, 0.1], [0.04, 2.2], [0.03, 4.4]], deep: [-0.1, -0.2],
    buoys: [
      { id: 'm1', name: 'Peat shore', theta: -0.9, depth: 0.28 },
      { id: 'm2', name: 'Open water', theta: 1.7, depth: 0.5 },
      { id: 'm3', name: 'Lily beds', theta: 3.0, depth: 0.3 },
    ],
  },
]

export const lakeById = (id: string) => LAKES.find((l) => l.id === id) ?? LAKES[0]

// ---------- geometry (shared by the canvas map and the DOM buoys) ----------

export type Frame = { cx: number; cy: number; base: number }

export type Box = { x: number; y: number; w: number; h: number }

/** Where the lake sits: centred in the map's box, leaving room for the title above and the scrubber below. */
export function frameFor(box: Box): Frame {
  return { cx: box.x + box.w / 2, cy: box.y + box.h * 0.53, base: Math.max(60, Math.min(box.w * 0.34, box.h * 0.3)) }
}

export type Shape = { shore: [number, number][]; deep: [number, number] }

export const shapeOf = (l: Lake): Shape => ({ shore: l.shore, deep: l.deep })

export function mixShape(a: Shape, b: Shape, k: number): Shape {
  const m = (x: number, y: number) => x + (y - x) * k
  return {
    shore: a.shore.map(([am, ap], i) => [m(am, b.shore[i][0]), m(ap, b.shore[i][1])] as [number, number]),
    deep: [m(a.deep[0], b.deep[0]), m(a.deep[1], b.deep[1])],
  }
}

/** Shoreline radius at angle θ, as a multiple of the frame's base radius. */
export function shoreR(s: Shape, theta: number) {
  let r = 1
  s.shore.forEach(([amp, ph], i) => { r += amp * Math.sin((i + 2) * theta + ph) })
  return r
}

/**
 * A point at angle θ on the contour that is `f` of the way from the shore (0) to the deepest
 * point (1). Contours shrink toward the deep point and wobble a little, like real bathymetry.
 */
export function contourPoint(fr: Frame, s: Shape, theta: number, f: number) {
  const shrink = Math.pow(1 - f, 0.92)
  const wobble = 1 + 0.035 * f * Math.sin(3 * theta + f * 9) + 0.02 * f * Math.sin(5 * theta - f * 4)
  const r = fr.base * shoreR(s, theta) * shrink * wobble
  const cx = fr.cx + s.deep[0] * fr.base * f
  const cy = fr.cy + s.deep[1] * fr.base * f
  return { x: cx + Math.cos(theta) * r, y: cy + Math.sin(theta) * r * 0.82 }
}

// ---------- readings ----------

export type Reading = {
  hour: number
  temp: number // °C
  oxygen: number // mg/L
  secchi: number // m (clarity)
  chlorophyll: number // µg/L
}

function rand(seed: number) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

/** Twenty-four hourly readings for one buoy, ending at the most recent hour. */
export function readingsFor(lake: Lake, buoy: Buoy): (Reading | null)[] {
  const r = rand(lake.seed * 97 + buoy.id.charCodeAt(1) * 13)
  const shallow = 1 - buoy.depth
  const baseT = 13.5 - (lake.elevation - 1600) / 220 + shallow * 1.4
  const bloomy = lake.id === 'mirelow' || buoy.id === 'e3'
  const out: Reading[] = []
  for (let h = 0; h < 24; h++) {
    const day = Math.sin(((h - 9) / 24) * Math.PI * 2) // coolest before dawn, warmest mid-afternoon
    const temp = baseT + day * (1.1 + shallow * 0.9) + (r() - 0.5) * 0.25
    const oxygen = 10.6 - (temp - 8) * 0.22 + day * 0.6 * shallow + (r() - 0.5) * 0.2
    const chl = (bloomy ? 9 : 2.4) + (bloomy ? Math.max(0, h - 10) * 0.75 : 0) + day * 0.6 + r() * 0.8
    const secchi = Math.max(0.6, (lake.maxDepth > 30 ? 9.5 : 6) - chl * 0.32 + (r() - 0.5) * 0.3)
    out.push({ hour: h, temp: round(temp, 1), oxygen: round(oxygen, 1), secchi: round(secchi, 1), chlorophyll: round(chl, 1) })
  }
  return out.map((r) => (buoy.lastHour !== undefined && r.hour > buoy.lastHour ? null : r))
}

export const BLOOM_AT = 14 // µg/L chlorophyll-a: bloom watch

export type MetricKey = 'temp' | 'oxygen' | 'secchi' | 'chlorophyll'
export type Metric = {
  key: MetricKey
  label: string
  unit: string
  /** Fixed axis so the same metric reads the same on every buoy and lake. */
  range: [number, number]
  /** The band that needs attention, drawn on the chart. */
  watch?: { from: number; to: number; label: string }
}

export const METRICS: Metric[] = [
  { key: 'temp', label: 'Water temperature', unit: '°C', range: [6, 16] },
  { key: 'oxygen', label: 'Dissolved oxygen', unit: 'mg/L', range: [4, 13], watch: { from: 4, to: 6, label: 'Low oxygen below 6 mg/L' } },
  { key: 'secchi', label: 'Clarity (Secchi depth)', unit: 'm', range: [0, 10], watch: { from: 0, to: 2, label: 'Murky below 2 m' } },
  { key: 'chlorophyll', label: 'Chlorophyll-a', unit: 'µg/L', range: [0, 24], watch: { from: BLOOM_AT, to: 24, label: `Bloom watch above ${BLOOM_AT} µg/L` } },
]

export type Status =
  | { level: 'ok' }
  | { level: 'watch'; metric: MetricKey; value: number; text: string }
  | { level: 'offline'; since: number }

/** The most urgent thing about one buoy at one hour. */
export function buoyStatus(buoy: Buoy, r: Reading | null): Status {
  if (!r) return { level: 'offline', since: buoy.lastHour ?? 0 }
  if (r.chlorophyll >= BLOOM_AT) return { level: 'watch', metric: 'chlorophyll', value: r.chlorophyll, text: 'Bloom watch' }
  if (r.oxygen < 6) return { level: 'watch', metric: 'oxygen', value: r.oxygen, text: 'Low oxygen' }
  if (r.secchi < 2) return { level: 'watch', metric: 'secchi', value: r.secchi, text: 'Murky' }
  return { level: 'ok' }
}

const rank = (s: Status) => (s.level === 'watch' ? 2 : s.level === 'offline' ? 1 : 0)

/** A lake's state at one hour: its buoys' statuses, worst first. */
export function lakeStatus(lake: Lake, hour: number) {
  const buoys = lake.buoys.map((b) => {
    const series = readingsFor(lake, b)
    const status = buoyStatus(b, series[hour])
    // How long the current watch has held, walking back hour by hour.
    let since = hour
    if (status.level === 'watch') while (since > 0 && buoyStatus(b, series[since - 1]).level === 'watch') since--
    return { buoy: b, status, since }
  }).sort((a, b) => rank(b.status) - rank(a.status))
  const worst = buoys[0]
  return { buoys, worst, watching: buoys.filter((x) => x.status.level === 'watch'), offline: buoys.filter((x) => x.status.level === 'offline'), rank: rank(worst.status) }
}

export const hourLabel = (h: number) => `${String(h).padStart(2, '0')}:00`
const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d
