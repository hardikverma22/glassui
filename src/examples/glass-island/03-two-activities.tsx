'use client'
import * as React from 'react'
import { BeadSwitch, GlassIsland } from '@/components/glassui'

export default function Example() {
  const [timer, setTimer] = React.useState(true)
  return (
    <div className="grid w-full max-w-md gap-16">
      <GlassIsland
        label="Call with Ada Kim"
        keyline="rgb(52 199 89 / 0.35)"
        leading={<span className="text-[#34c759]">Ada Kim</span>}
        trailing={<span className="text-[#34c759]">12:08</span>}
        detached={timer ? <span className="text-[11px] font-semibold text-[#ff9f0a]">4m</span> : undefined}
        detachedLabel="Tea timer, 4 minutes left"
      />
      <label className="flex items-center justify-center gap-3 text-sm font-medium">Tea timer running <BeadSwitch checked={timer} onCheckedChange={setTimer} /></label>
    </div>
  )
}

export const meta = { title: 'A second activity', description: 'A second activity separates from the island like a drop and joins back when it ends. Its minimal view shows live data, not a logo.', height: 260 }
