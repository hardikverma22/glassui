'use client'
import { GlassSurface } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassSurface asChild interactive radius={20} material="clear" adaptive className="px-6 py-4 font-semibold text-[var(--mn-ink)]">
      <button type="button">Press and hold</button>
    </GlassSurface>
  )
}

export const meta = { title: 'Interactive', description: 'interactive swells the glass on hover and press. asChild puts it on your own button.' }
