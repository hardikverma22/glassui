'use client'
import { Slider } from '@/components/glassui'

export default function Example() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Slider aria-label="Warmth" defaultValue={[30]} step={10} color="#d9822b" />
      <Slider aria-label="Calm" defaultValue={[60]} step={20} color="#2f8f6a" />
    </div>
  )
}

export const meta = { title: 'Colour and steps', description: 'color sets the liquid; step snaps the bead.', scene: 'dusk' }
