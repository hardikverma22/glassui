'use client'
import { GlassButton } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <GlassButton asChild variant="tinted"><a href="#examples">Read the examples</a></GlassButton>
      <GlassButton asChild variant="frosted"><a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a></GlassButton>
    </div>
  )
}

export const meta = { title: 'As a link', description: 'asChild renders your own element, so navigation stays a real link with the same glass.' }
