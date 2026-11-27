import { describe, expect, it } from 'vitest'
import { materials, resolveMaterial } from '@/registry/meniscus/lib/glass/materials'

describe('materials', () => {
  it('resolves presets and partial overrides', () => {
    expect(resolveMaterial('frosted')).toEqual(materials.frosted)
    const m = resolveMaterial({ base: 'dark', refraction: 40 })
    expect(m.refraction).toBe(40)
    expect(m.tint).toEqual(materials.dark.tint)
  })
  it('defaults to clear', () => {
    expect(resolveMaterial(undefined)).toEqual(materials.clear)
  })
})
