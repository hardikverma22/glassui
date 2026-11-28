'use client'
import { LiquidSlider } from '@/components/glassui'

export default function Example() {
  return (
    <div className="grid w-full max-w-sm gap-8">
      <LiquidSlider
        aria-label="Playback speed"
        defaultValue={[1]}
        min={0.5}
        max={2}
        step={0.25}
        formatValue={(v) => `${v}×`}
        marks={[{ value: 0.5, label: '0.5×' }, 0.75, { value: 1, label: '1×' }, 1.25, { value: 1.5, label: '1.5×' }, 1.75, { value: 2, label: '2×' }]}
      />
      <LiquidSlider aria-label="Brightness" defaultValue={[40]} step={20} marks={[0, 20, 40, 60, 80, 100]} />
    </div>
  )
}

export const meta = { title: 'Tick marks', description: 'marks puts ticks on the track, with optional labels under it. A tick turns white once the liquid reaches it; pair them with step so the bead lands on one.' }
