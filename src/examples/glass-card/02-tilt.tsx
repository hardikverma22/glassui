'use client'
import { GlassCard, GlassCardTitle, GlassCardDescription } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassCard tilt className="w-full max-w-xs">
      <GlassCardDescription>Focus this week</GlassCardDescription>
      <p className="mt-1 font-display text-5xl font-medium tracking-tight">14.5h</p>
      <GlassCardTitle className="mt-3 text-base">Up 2.1h from last week</GlassCardTitle>
    </GlassCard>
  )
}

export const meta = { title: 'Tilt', description: 'tilt leans the card toward the pointer. It is skipped for touch and reduced motion.', scene: 'lake' }
