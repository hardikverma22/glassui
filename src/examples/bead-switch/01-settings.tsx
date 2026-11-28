'use client'
import { BeadSwitch } from '@/components/glassui'

const rows = [['Do not disturb', true], ['Daily summary', false], ['Sounds', true]] as const

export default function Example() {
  return (
    <div className="grid w-full max-w-xs divide-y divide-[rgb(31_42_51/0.08)] rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] px-6 py-2">
      {rows.map(([label, on]) => (
        <label key={label} className="flex items-center justify-between gap-4 py-3 text-sm font-medium">
          {label} <BeadSwitch defaultChecked={on} />
        </label>
      ))}
    </div>
  )
}

export const meta = { title: 'Settings list', description: 'Wrap each switch in a label so the whole row toggles it.' }
