'use client'
import { GlassButton } from '@/components/meniscus'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <GlassButton size="sm">Small</GlassButton>
      <GlassButton size="md">Medium</GlassButton>
      <GlassButton size="lg">Large</GlassButton>
      <GlassButton size="icon" aria-label="Add"><Icon d="M12 5v14M5 12h14" /></GlassButton>
    </div>
  )
}

export const meta = { title: 'Sizes', description: 'Three heights plus a square icon size. Give icon buttons an aria-label.' }
