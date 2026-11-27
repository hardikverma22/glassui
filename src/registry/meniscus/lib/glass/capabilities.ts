/** What the current browser and user settings allow. */
export type Capabilities = {
  webgl2: boolean
  reducedMotion: boolean
  reducedTransparency: boolean
  moreContrast: boolean
  forcedColors: boolean
}

const mq = (q: string) => typeof window !== 'undefined' && window.matchMedia?.(q).matches === true

let cachedGL: boolean | null = null
export function hasWebGL2(): boolean {
  if (cachedGL !== null) return cachedGL
  if (typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    cachedGL = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    cachedGL = false
  }
  return cachedGL
}

export function readCapabilities(): Capabilities {
  return {
    webgl2: hasWebGL2(),
    reducedMotion: mq('(prefers-reduced-motion: reduce)'),
    reducedTransparency: mq('(prefers-reduced-transparency: reduce)'),
    moreContrast: mq('(prefers-contrast: more)'),
    forcedColors: mq('(forced-colors: active)'),
  }
}

/** Calls back whenever one of the user's accessibility settings changes. */
export function watchCapabilities(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const qs = [
    '(prefers-reduced-motion: reduce)',
    '(prefers-reduced-transparency: reduce)',
    '(prefers-contrast: more)',
    '(forced-colors: active)',
  ].map((q) => window.matchMedia(q))
  qs.forEach((q) => q.addEventListener('change', cb))
  return () => qs.forEach((q) => q.removeEventListener('change', cb))
}
