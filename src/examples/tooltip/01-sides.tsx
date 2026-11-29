'use client'
import { Tooltip, TooltipProvider, Button } from '@/components/glassui'

const sides = ['top', 'right', 'bottom', 'left'] as const

export default function Example() {
  return (
    <TooltipProvider>
      <div className="flex gap-3">
        {sides.map((side) => (
          <Tooltip key={side} content={`On the ${side}`} side={side}>
            <Button size="sm">{side}</Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

export const meta = { title: 'Sides', description: 'The lens grows from the edge facing its trigger and flips to stay on screen.' }
