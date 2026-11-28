'use client'
import * as React from 'react'
import { GlassBar, GlassBarLink, GlassButton } from '@/components/meniscus'

const pages = ['Overview', 'Projects', 'Team']

export default function Example() {
  // In your app these are real links (asChild with your router's Link); here they only switch the marker.
  const [page, setPage] = React.useState('Overview')
  return (
    <GlassBar position="static" aria-label="Example" className="w-full max-w-xl justify-between">
      <div className="flex gap-1">
        {pages.map((p) => (
          <GlassBarLink key={p} href={`#${p.toLowerCase()}`} active={page === p} onClick={(e) => { e.preventDefault(); setPage(p) }}>
            {p}
          </GlassBarLink>
        ))}
      </div>
      <GlassButton size="sm" variant="dark">Sign in</GlassButton>
    </GlassBar>
  )
}

export const meta = { title: 'In the flow, with an action', description: 'position="static" places the bar in the layout instead of fixing it to the viewport. The current page gets a short accent line, not a filled pill.', scene: 'lake' }
