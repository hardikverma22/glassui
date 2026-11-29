'use client'
import * as React from 'react'
import { Button, Gauge } from '@/components/glassui'

export default function Example() {
  const [used, setUsed] = React.useState(38)
  return (
    <div className="grid justify-items-center gap-4">
      <Gauge label="Storage used" value={used} max={64} unit="GB" formatValue={(v) => `${v} of 64 gigabytes used`} minLabel="0" maxLabel="64 GB" colors={['#9fc3dc', '#2f6f96']} />
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setUsed((u) => Math.max(0, u - 12))}>Free up 12 GB</Button>
        <Button size="sm" onClick={() => setUsed((u) => Math.min(64, u + 12))}>Add 12 GB</Button>
      </div>
    </div>
  )
}

export const meta = { title: 'Gradient with a unit', description: 'colors sets the gradient; formatValue says what screen readers hear. Big jumps glide and settle without swinging.', height: 340 }
