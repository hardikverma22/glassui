'use client'
import { Button } from '@/components/glassui'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="icon" aria-label="Add"><Icon d="M12 5v14M5 12h14" /></Button>
    </div>
  )
}

export const meta = { title: 'Sizes', description: 'Three heights plus a square icon size. Give icon buttons an aria-label.' }
