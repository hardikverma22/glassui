'use client'
import * as React from 'react'
import { Button, PageControl } from '@/components/glassui'

const steps = ['Pick your sounds', 'Set a focus length', 'Start your first session']

export default function Example() {
  const [page, setPage] = React.useState(0)
  return (
    <div className="grid w-full max-w-xs justify-items-center gap-5 text-center">
      <p className="font-display text-xl font-medium" aria-live="polite">{steps[page]}</p>
      <PageControl aria-label="Onboarding steps" count={steps.length} value={page} onValueChange={setPage} glass={false} />
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>Back</Button>
        <Button size="sm" variant="tinted" onClick={() => setPage((p) => Math.min(steps.length - 1, p + 1))} disabled={page === steps.length - 1}>Next</Button>
      </div>
    </div>
  )
}

export const meta = { title: 'Without glass, with buttons', description: 'glass={false} for use on a plain surface. Each change animates as a droplet; jump several pages by clicking a dot or dragging across them.' }
