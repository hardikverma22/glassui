'use client'
import * as React from 'react'
import { BubbleCheckbox, GlassButton } from '@/components/meniscus'

export default function Example() {
  const [ok, setOk] = React.useState(false)
  return (
    <div className="grid justify-items-start gap-4">
      <label className="flex items-center gap-3 text-sm">
        <BubbleCheckbox checked={ok} onCheckedChange={(v) => setOk(v === true)} /> I have read the terms
      </label>
      <GlassButton variant="tinted" disabled={!ok}>Continue</GlassButton>
    </div>
  )
}

export const meta = { title: 'Gate an action', description: 'Controlled with checked and onCheckedChange.' }
