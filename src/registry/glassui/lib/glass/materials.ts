/** What a glass surface is made of. Lengths are CSS px. */
export type Material = {
  /** Backdrop blur radius. 0 = perfectly clear glass. */
  frost: number
  /** Colour laid over the glass, 0–1 each, alpha = how much. */
  tint: [number, number, number, number]
  /** How far (px) the backdrop is pulled at the rim. */
  refraction: number
  /** Width (px) of the curved edge that bends light. */
  bevel: number
  /** Magnification of the flat middle. 1 = none. */
  magnify: number
  /** Colour separation at the rim (dispersion), 0–1. */
  chroma: number
  /** Brightness of the thin rim line, 0–1. */
  rim: number
  /** Strength of the specular highlight on the bevel, 0–1. */
  specular: number
  /** Drop shadow opacity, blur and vertical offset. */
  shadow: number
  shadowBlur: number
  shadowY: number
}

export type MaterialName = 'clear' | 'frosted' | 'tinted' | 'dark'

export const materials: Record<MaterialName, Material> = {
  clear: {
    frost: 0.6, tint: [1, 1, 1, 0.02], refraction: 24, bevel: 16, magnify: 1.06, chroma: 0.12,
    rim: 0.85, specular: 0.65, shadow: 0.1, shadowBlur: 14, shadowY: 4,
  },
  frosted: {
    frost: 7, tint: [1, 1, 1, 0.16], refraction: 18, bevel: 16, magnify: 1.02, chroma: 0.06,
    rim: 0.92, specular: 0.68, shadow: 0.1, shadowBlur: 20, shadowY: 6,
  },
  tinted: {
    frost: 6, tint: [0.24, 0.43, 0.56, 0.72], refraction: 18, bevel: 16, magnify: 1.03, chroma: 0.06,
    rim: 0.7, specular: 0.55, shadow: 0.22, shadowBlur: 18, shadowY: 8,
  },
  dark: {
    frost: 10, tint: [0.07, 0.1, 0.13, 0.5], refraction: 16, bevel: 16, magnify: 1.02, chroma: 0.05,
    rim: 0.55, specular: 0.4, shadow: 0.18, shadowBlur: 20, shadowY: 8,
  },
}

/**
 * A named material, or overrides on top of one. `tint` may be a readonly tuple, so a material
 * declared `as const` type-checks.
 */
export type MaterialProp =
  | MaterialName
  | (Partial<Omit<Material, 'tint'>> & { base?: MaterialName; tint?: readonly [number, number, number, number] })

export function resolveMaterial(m: MaterialProp | undefined, tint?: string): Material {
  const base = typeof m === 'string' ? materials[m] : materials[m?.base ?? 'clear']
  const over = typeof m === 'object' ? m : {}
  const out: Material = { ...base, ...over, tint: over.tint ? [...over.tint] : base.tint }
  if (tint) {
    const rgb = parseColor(tint)
    if (rgb) out.tint = [rgb[0], rgb[1], rgb[2], typeof m === 'string' && m === 'tinted' ? base.tint[3] : Math.max(out.tint[3], 0.6)]
  }
  return out
}

let probe: CanvasRenderingContext2D | null = null
/** Parses any CSS colour to 0–1 RGB using the browser's own parser. */
export function parseColor(css: string): [number, number, number] | null {
  // Hex and rgb() parse the same on the server and in the browser, so hydration matches.
  const c = css.trim()
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(c)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map((x) => x + x).join('') : hex[1]
    const n = parseInt(h, 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c)
  if (rgb) return [+rgb[1] / 255, +rgb[2] / 255, +rgb[3] / 255]
  if (typeof document === 'undefined') return null
  probe ??= document.createElement('canvas').getContext('2d')
  if (!probe) return null
  probe.fillStyle = '#000'
  probe.fillStyle = css
  const v = probe.fillStyle
  if (v.startsWith('#')) {
    const n = parseInt(v.slice(1), 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const m = v.match(/[\d.]+/g)
  return m ? [+m[0] / 255, +m[1] / 255, +m[2] / 255] : null
}
