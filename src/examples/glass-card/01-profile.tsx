'use client'
import { GlassCard, GlassCardTitle, GlassCardDescription, GlassButton } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassCard className="grid w-full max-w-sm gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-[linear-gradient(135deg,#9fc3dc,#f2b8a0)] font-semibold text-white">MR</span>
        <div>
          <GlassCardTitle>Maya Rao</GlassCardTitle>
          <GlassCardDescription>Product designer · Lisbon</GlassCardDescription>
        </div>
      </div>
      <div className="flex gap-2">
        <GlassButton size="sm" variant="tinted">Follow</GlassButton>
        <GlassButton size="sm">Message</GlassButton>
      </div>
    </GlassCard>
  )
}

export const meta = { title: 'Profile card', description: 'Title and description pick up the adaptive ink, so text stays readable over the scene.' }
