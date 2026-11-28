'use client'
import * as React from 'react'
import { GlassInput } from '@/components/meniscus'

export default function Example() {
  const [pw, setPw] = React.useState('')
  const [touched, setTouched] = React.useState(false)
  const short = touched && pw.length < 8
  return (
    <div className="w-full max-w-sm">
      <GlassInput
        label="New password"
        type="password"
        autoComplete="new-password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        onBlur={() => setTouched(true)}
        description="At least 8 characters."
        error={short ? `Add ${8 - pw.length} more characters.` : undefined}
      />
    </div>
  )
}

export const meta = { title: 'Validate on blur', description: 'Show the error after the person leaves the field. It replaces the hint and is linked with aria-describedby.' }
