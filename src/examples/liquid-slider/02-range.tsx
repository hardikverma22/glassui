'use client'
import * as React from 'react'
import { LiquidSlider } from '@/components/meniscus'

export default function Example() {
  const [range, setRange] = React.useState([40, 160])
  return (
    <div className="grid w-full max-w-sm gap-3">
      <p className="text-sm font-medium">Price: ${range[0]} – ${range[1]}</p>
      <LiquidSlider aria-label="Price" min={0} max={250} step={5} minStepsBetweenThumbs={4} value={range} onValueChange={setRange} formatValue={(v) => `$${v}`} />
    </div>
  )
}

export const meta = { title: 'Range', description: 'Pass two values for two beads. minStepsBetweenThumbs keeps them apart.' }
