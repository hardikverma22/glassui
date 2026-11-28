'use client'
import * as React from 'react'
import { DropletSegmented, NumberRoll } from '@/components/meniscus'

const data = { day: 3.2, week: 21.5, month: 88 }

export default function Example() {
  const [range, setRange] = React.useState<keyof typeof data>('week')
  return (
    <div className="grid justify-items-center gap-4">
      <p className="font-display text-5xl font-medium"><NumberRoll value={data[range]} format={{ maximumFractionDigits: 1 }} suffix=" h" /></p>
      <DropletSegmented aria-label="Range" value={range} onValueChange={(v) => setRange(v as keyof typeof data)} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
    </div>
  )
}

export const meta = { title: 'Switch a view', description: 'Controlled with value and onValueChange to drive the content above it.', scene: 'lake' }
