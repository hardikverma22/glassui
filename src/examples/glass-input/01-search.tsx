'use client'
import { GlassInput } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <GlassInput
        label="Search tasks"
        type="search"
        clearable
        leading={<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>}
      />
    </div>
  )
}

export const meta = { title: 'With an icon and clear button', description: 'leading puts an icon inside the field; clearable adds a button that empties it and keeps focus.' }
