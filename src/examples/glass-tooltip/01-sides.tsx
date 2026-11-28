'use client'
import { GlassTooltip, GlassTooltipProvider, GlassButton } from '@/components/meniscus'

const sides = ['top', 'right', 'bottom', 'left'] as const

export default function Example() {
  return (
    <GlassTooltipProvider>
      <div className="flex gap-3">
        {sides.map((side) => (
          <GlassTooltip key={side} content={`On the ${side}`} side={side}>
            <GlassButton size="sm">{side}</GlassButton>
          </GlassTooltip>
        ))}
      </div>
    </GlassTooltipProvider>
  )
}

export const meta = { title: 'Sides', description: 'The lens grows from the edge facing its trigger and flips to stay on screen.' }
