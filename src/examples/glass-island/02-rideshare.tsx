'use client'
import * as React from 'react'
import { GlassButton, GlassIsland } from '@/components/glassui'

export default function Example() {
  const [found, setFound] = React.useState(false)
  return (
    <div className="grid w-full max-w-md gap-44">
      <GlassIsland
        label="Ride"
        presentation="expanded"
        keyline="rgb(255 255 255 / 0.22)"
        leading={<span>{found ? 'Toyota Prius' : 'Finding a driver'}</span>}
        trailing={<span>{found ? '4 min' : '…'}</span>}
        expanded={
          found ? (
            <div className="grid gap-3 pb-1">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-sm font-semibold">JL</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold">Jonas is on the way</p>
                  <p className="text-[13px] font-medium text-white/60">Silver Prius · KX 41 PLM</p>
                </div>
              </div>
              <p className="rounded-[var(--island-inner-radius)] bg-white/10 px-3 py-2 text-[13px] font-medium text-white/80">Pickup at the north entrance</p>
            </div>
          ) : (
            <p className="pb-1 text-[13px] font-medium text-white/60">Looking for drivers near you</p>
          )
        }
      />
      <GlassButton className="justify-self-center" onClick={() => setFound((f) => !f)}>{found ? 'Reset' : 'Driver found'}</GlassButton>
    </div>
  )
}

export const meta = { title: 'Height that follows the content', description: 'Held open with presentation="expanded". While it looks for a driver the island stays short; when the details arrive it grows to fit them. The inner box uses --island-inner-radius, so its corners sit concentric with the island’s.', height: 380 }
