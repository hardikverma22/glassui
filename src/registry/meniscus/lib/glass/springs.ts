/**
 * Closed-form damped springs. Each step is exact for any dt, so motion stays identical at
 * 30, 60 or 120 Hz and never explodes on a long frame. Values keep their velocity when the
 * target changes mid-flight, which is what makes interrupted motion feel physical.
 */
export type SpringConfig = { omega: number; zeta: number }
export type Spring = { x: number; v: number; target: number; omega: number; zeta: number }

export const motionPresets = {
  /** Fast, barely overshoots. Focus rings, small toggles. */
  snappy: { omega: 26, zeta: 0.82 },
  /** The default: one small overshoot, like a settling drop. */
  liquid: { omega: 18, zeta: 0.68 },
  /** Opt-in: a visible wobble, for playful interfaces. */
  playful: { omega: 15, zeta: 0.42 },
  /** Calm settle with a soft overshoot. Larger surfaces. */
  gentle: { omega: 10, zeta: 0.72 },
  /** Thick and slow, never bounces. */
  viscous: { omega: 5.5, zeta: 1.25 },
} satisfies Record<string, SpringConfig>

export type MotionPreset = keyof typeof motionPresets

export function createSpring(x: number, config: SpringConfig = motionPresets.liquid): Spring {
  return { x, v: 0, target: x, omega: config.omega, zeta: config.zeta }
}

export function setSpringConfig(s: Spring, c: SpringConfig) {
  s.omega = c.omega
  s.zeta = c.zeta
}

const EPS_X = 1e-3
const EPS_V = 1e-2

/** Advances the spring by dt seconds. Returns true while it is still moving. */
export function stepSpring(s: Spring, dt: number): boolean {
  const { omega: w, zeta: z } = s
  const d = s.x - s.target
  const v0 = s.v
  if (Math.abs(d) < EPS_X * Math.max(1, Math.abs(s.target)) && Math.abs(v0) < EPS_V) {
    s.x = s.target
    s.v = 0
    return false
  }
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z)
    const e = Math.exp(-z * w * dt)
    const c = Math.cos(wd * dt)
    const sn = Math.sin(wd * dt)
    const b = (v0 + z * w * d) / wd
    const x = e * (d * c + b * sn)
    s.v = e * (v0 * c - ((z * w * v0 + w * w * d) / wd) * sn)
    s.x = s.target + x
  } else if (z === 1) {
    const e = Math.exp(-w * dt)
    const b = v0 + w * d
    s.x = s.target + (d + b * dt) * e
    s.v = (v0 - w * b * dt) * e
  } else {
    const r = w * Math.sqrt(z * z - 1)
    const r1 = -z * w + r
    const r2 = -z * w - r
    const c1 = (v0 - r2 * d) / (r1 - r2)
    const c2 = d - c1
    const e1 = Math.exp(r1 * dt)
    const e2 = Math.exp(r2 * dt)
    s.x = s.target + c1 * e1 + c2 * e2
    s.v = c1 * r1 * e1 + c2 * r2 * e2
  }
  return true
}

/** Jumps straight to the target (reduced motion, first layout). */
export function snapSpring(s: Spring, to = s.target) {
  s.target = to
  s.x = to
  s.v = 0
}

export const isSettled = (s: Spring) => s.x === s.target && s.v === 0
