'use client'
import { Card, CardTitle, CardDescription } from '@/components/glassui'

export default function Example() {
  return (
    <Card tilt className="w-full max-w-xs">
      <CardDescription>Focus this week</CardDescription>
      <p className="mt-1 font-display text-5xl font-medium tracking-tight">14.5h</p>
      <CardTitle className="mt-3 text-base">Up 2.1h from last week</CardTitle>
    </Card>
  )
}

export const meta = { title: 'Tilt', description: 'tilt leans the card toward the pointer. It is skipped for touch and reduced motion.', scene: 'lake' }
