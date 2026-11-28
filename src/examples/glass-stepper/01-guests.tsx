'use client'
import { GlassStepper } from '@/components/glassui'

export default function Example() {
  return <GlassStepper label="Guests" defaultValue={2} min={1} max={12} />
}

export const meta = { title: 'With a label', description: 'Press and hold to repeat; it speeds up the longer you hold. At 1 or 12 the glass bumps instead of doing nothing.' }
