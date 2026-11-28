'use client'
import { GlassSurface } from '@/components/glassui'

export default function Example() {
  return (
    <GlassSurface
      asChild
      interactive
      radius="pill"
      material="frosted"
      adaptive
      // While pressed, the frosted body melts into a clear lens that magnifies the scene.
      pressMaterial={{ frost: 0, tint: [1, 1, 1, 0.04], refraction: 28, magnify: 1.12 }}
      className="px-8 py-4 text-[15px] font-semibold text-[var(--glass-ink)]"
    >
      <button type="button">Press and hold</button>
    </GlassSurface>
  )
}

export const meta = { title: 'Interactive', description: 'interactive swells the glass on hover and press; pressMaterial is what it melts into while held. asChild puts it on your own button.', scene: 'lake' }
