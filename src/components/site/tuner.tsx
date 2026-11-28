'use client'
import * as React from 'react'
import { GlassBackdrop, GlassSurface, LiquidSlider, DropletSegmented, materials, type MotionPreset, type SceneName, type Material } from '@/registry/meniscus'
import { CodeBlock } from './code-block'

type Key = 'refraction' | 'bevel' | 'magnify' | 'chroma' | 'frost' | 'tintA' | 'rim' | 'specular' | 'shadow' | 'radius'
const controls: { key: Key; label: string; min: number; max: number; step: number; unit?: string; group: 'Optics' | 'Surface' | 'Light' }[] = [
  { key: 'refraction', label: 'Refraction', min: 0, max: 60, step: 1, unit: 'px', group: 'Optics' },
  { key: 'bevel', label: 'Bevel', min: 2, max: 40, step: 1, unit: 'px', group: 'Optics' },
  { key: 'magnify', label: 'Magnify', min: 1, max: 1.6, step: 0.01, unit: '×', group: 'Optics' },
  { key: 'chroma', label: 'Dispersion', min: 0, max: 1, step: 0.01, group: 'Optics' },
  { key: 'frost', label: 'Frost', min: 0, max: 24, step: 0.5, unit: 'px', group: 'Surface' },
  { key: 'tintA', label: 'Tint', min: 0, max: 0.7, step: 0.01, group: 'Surface' },
  { key: 'rim', label: 'Rim light', min: 0, max: 1, step: 0.01, group: 'Light' },
  { key: 'specular', label: 'Specular', min: 0, max: 1, step: 0.01, group: 'Light' },
  { key: 'shadow', label: 'Shadow', min: 0, max: 0.5, step: 0.01, group: 'Light' },
  { key: 'radius', label: 'Radius', min: 0, max: 120, step: 1, unit: 'px', group: 'Surface' },
]

const start = (m: Material): Record<Key, number> => ({ refraction: m.refraction, bevel: m.bevel, magnify: m.magnify, chroma: m.chroma, frost: m.frost, tintA: m.tint[3], rim: m.rim, specular: m.specular, shadow: m.shadow, radius: 120 })
const r2 = (n: number) => Math.round(n * 100) / 100

export function Tuner() {
  const [v, setV] = React.useState(() => start(materials.clear))
  const [scene, setScene] = React.useState<SceneName>('stage')
  const [motion, setMotion] = React.useState<MotionPreset>('liquid')
  const material = React.useMemo(() => ({ base: 'clear' as const, refraction: v.refraction, bevel: v.bevel, magnify: v.magnify, chroma: v.chroma, frost: v.frost, tint: [1, 1, 1, v.tintA] as [number, number, number, number], rim: v.rim, specular: v.specular, shadow: v.shadow }), [v])
  const code = `<GlassSurface
  interactive
  motion="${motion}"
  radius={${v.radius}}
  material={{
    refraction: ${r2(v.refraction)}, bevel: ${r2(v.bevel)}, magnify: ${r2(v.magnify)},
    chroma: ${r2(v.chroma)}, frost: ${r2(v.frost)}, tint: [1, 1, 1, ${r2(v.tintA)}],
    rim: ${r2(v.rim)}, specular: ${r2(v.specular)}, shadow: ${r2(v.shadow)},
  }}
/>`
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="grid gap-4">
        <GlassBackdrop scene={scene} className="grid min-h-[440px] place-items-center overflow-hidden rounded-[32px]">
          <GlassSurface interactive motion={motion} radius={v.radius} material={material} className="h-44 w-[min(420px,80%)]" aria-hidden="true" />
        </GlassBackdrop>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <span className="text-xs font-semibold text-slate-2">Backdrop</span>
          <DropletSegmented size="sm" aria-label="Backdrop" value={scene} onValueChange={(s) => setScene(s as SceneName)} options={[{ value: 'stage', label: 'Stage' }, { value: 'sky', label: 'Sky' }, { value: 'lake', label: 'Lake' }, { value: 'rain', label: 'Rain' }]} />
          <span className="text-xs font-semibold text-slate-2">Motion</span>
          <DropletSegmented size="sm" aria-label="Motion" value={motion} onValueChange={(m) => setMotion(m as MotionPreset)} options={[{ value: 'snappy', label: 'Snappy' }, { value: 'liquid', label: 'Liquid' }, { value: 'playful', label: 'Playful' }, { value: 'viscous', label: 'Viscous' }]} />
        </div>
      </div>
      <div className="grid content-start gap-5">
        <div className="grid gap-2 rounded-[28px] border border-[rgb(31_42_51/0.12)] bg-white/40 p-5">
          {(['Optics', 'Surface', 'Light'] as const).map((g) => (
            <fieldset key={g} className="grid gap-1.5 [&+&]:mt-3">
              <legend className="mb-1 text-xs font-semibold text-slate-2">{g}</legend>
              {controls.filter((c) => c.group === g).map((c) => (
                <div key={c.key} className="grid grid-cols-[96px_1fr_48px] items-center gap-3 text-sm">
                  <span id={`t-${c.key}`} className="font-medium">{c.label}</span>
                  <LiquidSlider aria-labelledby={`t-${c.key}`} min={c.min} max={c.max} step={c.step} value={[v[c.key]]} onValueChange={([x]) => setV((s) => ({ ...s, [c.key]: x }))} />
                  <span className="text-right tabular-nums text-slate-2">{r2(v[c.key])}{c.unit ?? ''}</span>
                </div>
              ))}
            </fieldset>
          ))}
          <div className="mt-2 flex flex-wrap gap-2">
            {(['clear', 'frosted', 'tinted', 'dark'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setV({ ...start(materials[m]), radius: v.radius })} className="rounded-full border border-[rgb(31_42_51/0.16)] px-3 py-1.5 text-[13px] font-medium capitalize hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">{m}</button>
            ))}
          </div>
        </div>
        <CodeBlock code={code} label="Props" />
      </div>
    </div>
  )
}
