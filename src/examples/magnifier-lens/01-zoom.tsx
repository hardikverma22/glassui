'use client'
import { MagnifierLens } from '@/components/meniscus'

export default function Example() {
  return <MagnifierLens scene="sky" alt="Clouds over a calm sky" zoom={3} size={120} className="h-56 w-full max-w-md" />
}

export const meta = { title: 'Stronger zoom, smaller lens', description: 'zoom and size in px. Arrow keys move the lens; + and − change the zoom.' }
