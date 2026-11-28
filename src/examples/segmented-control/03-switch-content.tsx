'use client'
import * as React from 'react'
import { SegmentedControl, NumberRoll, GlassCard } from '@/components/meniscus'

const data = { day: 3.2, week: 21.5, month: 88 }
const words = { day: 'today', week: 'this week', month: 'this month' }

export default function Example() {
  const [range, setRange] = React.useState<keyof typeof data>('week')
  return (
    <GlassCard className="grid w-full max-w-sm justify-items-center gap-1 !py-7">
      <p className="font-display text-6xl font-semibold tracking-[-0.03em]">
        <NumberRoll value={data[range]} format={{ maximumFractionDigits: 1 }} suffix={<span className="ml-1.5 text-2xl font-medium text-[var(--mn-ink-muted)]">h</span>} />
      </p>
      <p className="text-sm text-[var(--mn-ink-muted)]">Focus time {words[range]}</p>
      <SegmentedControl className="mt-5" aria-label="Range" value={range} onValueChange={(v) => setRange(v as keyof typeof data)} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
    </GlassCard>
  )
}

export const meta = { title: 'Switch a view', description: 'Controlled with value and onValueChange to drive the content above it.' }
