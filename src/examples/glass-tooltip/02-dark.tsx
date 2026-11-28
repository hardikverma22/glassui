'use client'
import { GlassTooltip, GlassButton } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassTooltip content="Saved 2 minutes ago" tone="dark">
      <GlassButton variant="dark">Hover or focus me</GlassButton>
    </GlassTooltip>
  )
}

export const meta = { title: 'Dark tone', description: 'tone="dark" for light, busy backgrounds.', scene: 'paper' }
