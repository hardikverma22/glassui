'use client'
import { Tooltip, Button } from '@/components/glassui'

export default function Example() {
  return (
    <Tooltip content="Saved 2 minutes ago" tone="dark">
      <Button variant="dark">Hover or focus me</Button>
    </Tooltip>
  )
}

export const meta = { title: 'Dark tone', description: 'tone="dark" for light, busy backgrounds.', scene: 'paper' }
