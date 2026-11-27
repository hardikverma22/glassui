/**
 * Synthesised ambience for Still: rain, café, waves and fire, made from filtered noise with the
 * Web Audio API. No audio files to download; starts only after a user gesture.
 */
export type SoundId = 'rain' | 'cafe' | 'waves' | 'fire'

type Voice = { gain: GainNode; stop: () => void }

function noiseBuffer(ctx: AudioContext, kind: 'white' | 'pink' | 'brown', seconds = 4) {
  const len = ctx.sampleRate * seconds
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      if (kind === 'white') d[i] = w * 0.5
      else if (kind === 'pink') {
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
        b6 = w * 0.115926
      } else {
        last = (last + 0.02 * w) / 1.02
        d[i] = last * 3.5
      }
    }
  }
  return buf
}

export class Ambience {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private voices = new Map<SoundId, Voice>()
  private levels: Record<SoundId, number> = { rain: 0, cafe: 0, waves: 0, fire: 0 }
  private enabled = true

  private ensure() {
    if (this.ctx) return this.ctx
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = this.enabled ? 0.9 : 0
    this.master.connect(ctx.destination)
    this.voices.set('rain', this.rain(ctx))
    this.voices.set('cafe', this.cafe(ctx))
    this.voices.set('waves', this.waves(ctx))
    this.voices.set('fire', this.fire(ctx))
    for (const [id, v] of this.voices) v.gain.gain.value = this.curve(this.levels[id])
    return ctx
  }

  private curve = (v: number) => (v / 100) ** 2 * 0.9

  private loop(ctx: AudioContext, buf: AudioBuffer) {
    const s = ctx.createBufferSource()
    s.buffer = buf
    s.loop = true
    s.start(0, Math.random() * buf.duration)
    return s
  }

  private rain(ctx: AudioContext): Voice {
    const gain = ctx.createGain()
    const src = this.loop(ctx, noiseBuffer(ctx, 'pink'))
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000
    src.connect(hp).connect(lp).connect(gain).connect(this.master!)
    return { gain, stop: () => src.stop() }
  }

  private cafe(ctx: AudioContext): Voice {
    const gain = ctx.createGain()
    const src = this.loop(ctx, noiseBuffer(ctx, 'brown'))
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.7
    const mur = ctx.createGain(); mur.gain.value = 0.8
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.23
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.25
    lfo.connect(lfoG).connect(mur.gain)
    lfo.start()
    src.connect(bp).connect(mur).connect(gain).connect(this.master!)
    // Occasional soft cup clinks.
    let alive = true
    const clink = () => {
      if (!alive) return
      if (gain.gain.value > 0.01) {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.type = 'sine'
        o.frequency.value = 2200 + Math.random() * 1600
        g.gain.setValueAtTime(0.0001, ctx.currentTime)
        g.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.005)
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35)
        o.connect(g).connect(gain)
        o.start()
        o.stop(ctx.currentTime + 0.4)
      }
      window.setTimeout(clink, 1800 + Math.random() * 5200)
    }
    clink()
    return { gain, stop: () => { alive = false; src.stop(); lfo.stop() } }
  }

  private waves(ctx: AudioContext): Voice {
    const gain = ctx.createGain()
    const src = this.loop(ctx, noiseBuffer(ctx, 'brown', 6))
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900
    const swell = ctx.createGain(); swell.gain.value = 0.55
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.45
    lfo.connect(lfoG).connect(swell.gain)
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.09
    const lfo2G = ctx.createGain(); lfo2G.gain.value = 500
    lfo2.connect(lfo2G).connect(lp.frequency)
    lfo.start(); lfo2.start()
    src.connect(lp).connect(swell).connect(gain).connect(this.master!)
    return { gain, stop: () => { src.stop(); lfo.stop(); lfo2.stop() } }
  }

  private fire(ctx: AudioContext): Voice {
    const gain = ctx.createGain()
    const src = this.loop(ctx, noiseBuffer(ctx, 'brown'))
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600
    src.connect(lp).connect(gain).connect(this.master!)
    const crackBuf = noiseBuffer(ctx, 'white', 1)
    let alive = true
    const crackle = () => {
      if (!alive) return
      if (gain.gain.value > 0.01) {
        const s = ctx.createBufferSource()
        s.buffer = crackBuf
        const g = ctx.createGain()
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500 + Math.random() * 2500
        const t = ctx.currentTime
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.25 + Math.random() * 0.4, t + 0.002)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.06)
        s.connect(hp).connect(g).connect(gain)
        s.start(t, Math.random() * 0.8, 0.12)
      }
      window.setTimeout(crackle, 40 + Math.random() * 420)
    }
    crackle()
    return { gain, stop: () => { alive = false; src.stop() } }
  }

  /** Must be called from a user gesture the first time. */
  resume() {
    const ctx = this.ensure()
    if (ctx && ctx.state === 'suspended') void ctx.resume()
  }

  setLevel(id: SoundId, value: number) {
    this.levels[id] = value
    const v = this.voices.get(id)
    if (v && this.ctx) v.gain.gain.setTargetAtTime(this.curve(value), this.ctx.currentTime, 0.08)
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.1)
  }

  chime() {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    const t = ctx.currentTime
    for (const [i, f] of [660, 880, 1320].entries()) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t + i * 0.12)
      g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.12 + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 1.4)
      o.connect(g).connect(ctx.destination)
      o.start(t + i * 0.12)
      o.stop(t + i * 0.12 + 1.5)
    }
  }

  dispose() {
    for (const v of this.voices.values()) v.stop()
    void this.ctx?.close()
    this.ctx = null
    this.voices.clear()
  }
}
