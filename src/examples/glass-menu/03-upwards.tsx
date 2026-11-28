'use client'
import * as React from 'react'
import { GlassMenu } from '@/components/glassui'

const speeds = ['0.5×', '1×', '1.5×', '2×']

export default function Example() {
  const [speed, setSpeed] = React.useState('1×')
  return (
    <div className="flex h-full items-end pb-6">
      <GlassMenu
        side="top"
        align="center"
        aria-label={`Playback speed, ${speed}`}
        className="min-w-[5.5rem] font-semibold tabular-nums"
        menuClassName="min-w-[9rem]"
        items={speeds.map((s) => ({ label: s, checked: s === speed, onSelect: () => setSpeed(s) }))}
      >
        {speed}
      </GlassMenu>
    </div>
  )
}

export const meta = { title: 'Opening upwards', description: 'Near the bottom of a player, the menu grows up out of the button. Centred, it widens evenly on both sides; the current speed carries a check.', height: 360 }
