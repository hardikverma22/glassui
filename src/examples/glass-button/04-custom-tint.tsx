'use client'
import { GlassButton } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <GlassButton variant="tinted" tint="#2f8f6a">Approve</GlassButton>
      <GlassButton variant="tinted" tint="#b4432c">Delete</GlassButton>
      <GlassButton variant="tinted" tint="#6b4fa3">Upgrade</GlassButton>
    </div>
  )
}

export const meta = { title: 'Any colour', description: 'tint takes any CSS colour. Pick one dark enough for white text.' }
