import { describe, expect, it } from 'vitest'
import { createSpring, stepSpring, motionPresets, snapSpring } from '@/registry/meniscus/lib/glass/springs'

const run = (s: ReturnType<typeof createSpring>, seconds: number, hz = 60) => {
  let peak = s.x
  for (let i = 0; i < seconds * hz; i++) { stepSpring(s, 1 / hz); peak = Math.max(peak, s.x) }
  return peak
}

describe('springs', () => {
  it('settles exactly on the target for every preset', () => {
    for (const cfg of Object.values(motionPresets)) {
      const s = createSpring(0, cfg)
      s.target = 1
      run(s, 4)
      expect(s.x).toBe(1)
      expect(s.v).toBe(0)
    }
  })
  it('liquid overshoots (the wobble), viscous never does', () => {
    const l = createSpring(0, motionPresets.liquid); l.target = 1
    const v = createSpring(0, motionPresets.viscous); v.target = 1
    expect(run(l, 3)).toBeGreaterThan(1.05)
    expect(run(v, 3)).toBeLessThanOrEqual(1.0001)
  })
  it('is frame-rate independent', () => {
    const a = createSpring(0, motionPresets.liquid); a.target = 1
    const b = createSpring(0, motionPresets.liquid); b.target = 1
    for (let i = 0; i < 30; i++) stepSpring(a, 1 / 60)
    for (let i = 0; i < 60; i++) stepSpring(b, 1 / 120)
    expect(Math.abs(a.x - b.x)).toBeLessThan(1e-9)
  })
  it('keeps velocity when the target changes mid-flight', () => {
    const s = createSpring(0, motionPresets.gentle); s.target = 1
    for (let i = 0; i < 10; i++) stepSpring(s, 1 / 60)
    const v = s.v
    s.target = -1
    stepSpring(s, 1 / 240)
    expect(s.v).toBeGreaterThan(0)
    expect(Math.abs(s.v - v)).toBeLessThan(Math.abs(v))
  })
  it('never explodes on a huge frame', () => {
    const s = createSpring(0, motionPresets.snappy); s.target = 100
    stepSpring(s, 5)
    expect(Number.isFinite(s.x)).toBe(true)
    expect(Math.abs(s.x - 100)).toBeLessThan(1)
  })
  it('snaps', () => {
    const s = createSpring(3); snapSpring(s, 7)
    expect([s.x, s.v, s.target]).toEqual([7, 0, 7])
  })
})
