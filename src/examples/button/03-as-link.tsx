'use client'
import { Button } from '@/components/glassui'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button asChild variant="tinted"><a href="#examples">Read the examples</a></Button>
      <Button asChild variant="frosted"><a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a></Button>
    </div>
  )
}

export const meta = { title: 'As a link', description: 'asChild renders your own element, so navigation stays a real link with the same glass.' }
