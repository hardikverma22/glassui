/** WCAG relative luminance of an sRGB colour (0–1 channels). */
export function luminance([r, g, b]: [number, number, number]): number {
  const f = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrastRatio(l1: number, l2: number): number {
  const [a, b] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (a + 0.05) / (b + 0.05)
}

export type TintDecision = {
  /** Text colour that reads best on this glass. */
  ink: 'dark' | 'light'
  /** Extra tint alpha (0–1) needed to reach the target contrast. */
  boost: number
  /** Contrast reached after the boost. */
  ratio: number
}

const DARK: [number, number, number] = [0.11, 0.15, 0.19]
const LIGHT: [number, number, number] = [1, 1, 1]

/**
 * Given the average colour behind a glass surface and the glass tint, picks the text colour and
 * how much extra tint is needed so text keeps at least `target` contrast (WCAG AA = 4.5).
 */
export function decideTint(
  backdrop: [number, number, number],
  tint: [number, number, number, number],
  target = 4.5,
  forceInk?: 'dark' | 'light',
): TintDecision {
  const mix = (a: number) =>
    [0, 1, 2].map((i) => backdrop[i] * (1 - a) + tint[i] * a) as [number, number, number]
  const base = luminance(mix(tint[3]))
  const ink: TintDecision['ink'] = forceInk ?? (contrastRatio(base, luminance(DARK)) >= contrastRatio(base, luminance(LIGHT)) ? 'dark' : 'light')
  const inkL = luminance(ink === 'dark' ? DARK : LIGHT)
  // Push towards white (dark ink) or towards near-black (light ink) until the target is met.
  const toward: [number, number, number] = ink === 'dark' ? [1, 1, 1] : [0.05, 0.07, 0.1]
  let boost = 0
  let ratio = contrastRatio(base, inkL)
  for (let a = 0; a <= 1.0001 && ratio < target; a += 0.02) {
    boost = a
    const c = mix(tint[3]).map((v, i) => v * (1 - a) + toward[i] * a) as [number, number, number]
    ratio = contrastRatio(luminance(c), inkL)
  }
  return { ink, boost, ratio }
}

/**
 * Picks ink from the average colour, then makes sure the worst sample under the glass (darkest for
 * dark ink, lightest for light ink) still reaches the target, boosting the tint if it does not.
 */
export function decideTintWorstCase(
  avg: [number, number, number],
  darkest: [number, number, number],
  lightest: [number, number, number],
  tint: [number, number, number, number],
  target = 4.5,
): TintDecision {
  const first = decideTint(avg, tint, target)
  const worst = decideTint(first.ink === 'dark' ? darkest : lightest, tint, target, first.ink)
  return worst.boost > first.boost ? worst : first
}
