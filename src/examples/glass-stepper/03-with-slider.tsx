'use client'
import * as React from 'react'
import { GlassStepper, LiquidSlider } from '@/components/glassui'

export default function Example() {
  const [v, setV] = React.useState(40)
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="flex items-center justify-between">
        <span id="temp-label" className="text-[15px] font-medium">Temperature</span>
        <GlassStepper aria-label="Temperature" unit="°C" value={v} onValueChange={setV} min={10} max={90} />
      </div>
      <LiquidSlider aria-labelledby="temp-label" value={[v]} onValueChange={([x]) => setV(x)} min={10} max={90} color="#d9822b" />
    </div>
  )
}

export const meta = { title: 'Paired with a slider', description: 'The slider gets you close fast; the stepper lands on the exact value. Both drive the same number.', scene: 'dusk' }
