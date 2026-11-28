'use client'
import { MagnifierLens } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      <MagnifierLens scene="lake" alt="Ripples on a lake at dawn" zoom={1.8} size={150} className="h-64 w-full" />
      <MagnifierLens scene="sky" alt="Soft clouds in a morning sky" zoom={3} size={110} className="h-64 w-full" />
    </div>
  )
}

export const meta = { title: 'Zoom and lens size', description: 'zoom sets the magnification and size the lens diameter in px. Arrow keys move the lens; + and − change the zoom.', scene: 'none' }
