'use client'
import * as React from 'react'
import { NumberRoll, GlassButton } from '@/components/meniscus'

export default function Example() {
  const [n, setN] = React.useState(3)
  return (
    <div className="flex items-center gap-4">
      <GlassButton size="icon" aria-label="Fewer" onClick={() => setN((x) => Math.max(0, x - 1))}>−</GlassButton>
      <p className="w-20 text-center font-display text-4xl font-medium"><NumberRoll value={n} /></p>
      <GlassButton size="icon" aria-label="More" onClick={() => setN((x) => x + 1)}>+</GlassButton>
    </div>
  )
}

export const meta = { title: 'Counter', description: 'Each digit rolls on its own spring, so 9 → 10 carries over.' }
