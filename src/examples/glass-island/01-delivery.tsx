'use client'
import * as React from 'react'
import { GlassButton, GlassIsland, NumberRoll } from '@/components/glassui'

export default function Example() {
  const [mins, setMins] = React.useState(12)
  const [alert, setAlert] = React.useState(0)
  const arriving = mins <= 2
  const next = () => setMins((m) => {
    const n = Math.max(1, m - 5)
    if (n <= 2 && m > 2) setAlert((a) => a + 1) // an important update: expand for a moment
    return n
  })
  return (
    <div className="grid w-full max-w-md gap-36">
      <GlassIsland
        label="Delivery"
        keyline="rgb(52 199 89 / 0.35)"
        leading={<span className="text-[#34c759]">{arriving ? 'Arriving' : 'On the way'}</span>}
        trailing={<span className="text-[#34c759]"><NumberRoll value={mins} /> min</span>}
        alert={alert || undefined}
        alertLabel="Your order is arriving"
        expanded={
          <div className="pb-1">
            <p className="text-[15px] font-semibold">{arriving ? 'Your rider is outside' : 'Your order is on the way'}</p>
            <p className="text-[13px] font-medium text-white/60">Pad thai, spring rolls · 2 items</p>
          </div>
        }
      />
      <GlassButton className="justify-self-center" onClick={next} disabled={mins <= 1}>Advance 5 minutes</GlassButton>
    </div>
  )
}

export const meta = { title: 'Alert on an important update', description: 'The minutes roll as they change. When the order is two minutes out, changing alert expands the island for three seconds and announces it, then it settles back.', height: 360 }
