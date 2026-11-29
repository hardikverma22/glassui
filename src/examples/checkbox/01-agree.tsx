'use client'
import * as React from 'react'
import { Checkbox, Button } from '@/components/glassui'

export default function Example() {
  const [ok, setOk] = React.useState(false)
  return (
    <div className="grid justify-items-start gap-4">
      <label className="flex items-center gap-3 text-sm">
        <Checkbox checked={ok} onCheckedChange={(v) => setOk(v === true)} /> I have read the terms
      </label>
      <Button variant="tinted" disabled={!ok}>Continue</Button>
    </div>
  )
}

export const meta = { title: 'Gate an action', description: 'Controlled with checked and onCheckedChange.' }
