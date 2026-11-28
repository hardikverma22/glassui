'use client'
import { BeadSwitch } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="grid gap-3 text-sm font-medium">
      <label className="flex items-center gap-3"><BeadSwitch disabled /> Off and locked</label>
      <label className="flex items-center gap-3"><BeadSwitch disabled defaultChecked /> On and locked</label>
    </div>
  )
}

export const meta = { title: 'Disabled', description: 'Disabled switches dim and ignore input, with the state still announced.' }
