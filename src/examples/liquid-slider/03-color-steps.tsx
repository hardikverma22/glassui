'use client'
import { LiquidSlider } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <LiquidSlider aria-label="Warmth" defaultValue={[30]} step={10} color="#d9822b" />
      <LiquidSlider aria-label="Calm" defaultValue={[60]} step={20} color="#2f8f6a" />
    </div>
  )
}

export const meta = { title: 'Colour and steps', description: 'color sets the liquid; step snaps the bead.', scene: 'dusk' }
