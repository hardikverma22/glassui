'use client'
import { GlassBackdrop, GlassSurface, type SceneDef } from '@/components/meniscus'

// Your own animated scene: any Canvas2D drawing, given the size and the time in seconds.
const stripes: SceneDef = {
  animated: true,
  draw(ctx, w, h, t) {
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = `hsl(${200 + i * 12 + Math.sin(t + i) * 10} 60% ${60 + (i % 2) * 12}%)`
      ctx.fillRect((i / 12) * w, 0, w / 12 + 1, h)
    }
  },
}

export default function Example() {
  return (
    <GlassBackdrop scene={stripes} className="grid w-full place-items-center rounded-3xl p-10">
      <GlassSurface material="clear" radius="pill" className="px-8 py-4 font-semibold text-[#1f2a33]">Bent stripes</GlassSurface>
    </GlassBackdrop>
  )
}

export const meta = { title: 'Your own scene', description: 'A scene is a draw function plus whether it animates. The stripes bend at the rim of the glass.', scene: 'paper' }
