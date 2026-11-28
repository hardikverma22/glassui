'use client'
import { BeadSwitch, GlassCard } from '@/components/meniscus'

const rows = [['Do not disturb', true], ['Daily summary', false], ['Sounds', true]] as const

export default function Example() {
  return (
    <GlassCard className="grid w-full max-w-xs divide-y divide-[rgb(31_42_51/0.08)] !py-2">
      {rows.map(([label, on]) => (
        <label key={label} className="flex items-center justify-between gap-4 py-3 text-sm font-medium">
          {label} <BeadSwitch defaultChecked={on} />
        </label>
      ))}
    </GlassCard>
  )
}

export const meta = { title: 'Settings list', description: 'Wrap each switch in a label so the whole row toggles it.' }
