'use client'
import { Switch } from '@/components/glassui'

export default function Example() {
  return (
    <div className="grid gap-3 text-sm font-medium">
      <label className="flex items-center gap-3"><Switch disabled /> Off and locked</label>
      <label className="flex items-center gap-3"><Switch disabled defaultChecked /> On and locked</label>
    </div>
  )
}

export const meta = { title: 'Disabled', description: 'Disabled switches dim and ignore input, with the state still announced.' }
