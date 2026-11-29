'use client'
import * as React from 'react'
import { NumberRoll, Button } from '@/components/glassui'

export default function Example() {
  const [v, setV] = React.useState(1249.5)
  return (
    <div className="grid justify-items-center gap-4">
      <p className="font-display text-5xl font-medium tracking-tight">
        <NumberRoll value={v} format={{ style: 'currency', currency: 'USD' }} />
      </p>
      <Button size="sm" onClick={() => setV((x) => Math.round((x + Math.random() * 400 - 120) * 100) / 100)}>New sale</Button>
    </div>
  )
}

export const meta = { title: 'Currency', description: 'Any Intl.NumberFormat options, so currencies, units and locales just work.' }
