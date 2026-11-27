import { describe, expect, it } from 'vitest'
import { contrastRatio, decideTint, luminance } from '@/registry/meniscus/lib/glass/contrast'

describe('contrast', () => {
  it('matches WCAG for black on white', () => {
    expect(contrastRatio(luminance([0, 0, 0]), luminance([1, 1, 1]))).toBeCloseTo(21, 0)
  })
  it('picks dark ink on light backdrops', () => {
    const d = decideTint([0.9, 0.92, 0.94], [1, 1, 1, 0.1])
    expect(d.ink).toBe('dark')
    expect(d.ratio).toBeGreaterThanOrEqual(4.5)
  })
  it('picks light ink on dark backdrops', () => {
    const d = decideTint([0.05, 0.08, 0.12], [1, 1, 1, 0.05])
    expect(d.ink).toBe('light')
    expect(d.ratio).toBeGreaterThanOrEqual(4.5)
  })
  it('boosts the tint on mid-tone backdrops until text passes AA', () => {
    const d = decideTint([0.45, 0.5, 0.55], [1, 1, 1, 0.05])
    expect(d.boost).toBeGreaterThan(0)
    expect(d.ratio).toBeGreaterThanOrEqual(4.5)
  })
  it('handles saturated colour backdrops', () => {
    for (const c of [[1, 0, 0], [0, 0.6, 0], [0.2, 0.3, 1], [1, 0.8, 0]] as [number, number, number][]) {
      expect(decideTint(c, [1, 1, 1, 0.1]).ratio).toBeGreaterThanOrEqual(4.5)
    }
  })
})
