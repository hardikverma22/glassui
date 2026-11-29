'use client'
import * as React from 'react'
import { Navbar, NavbarLink, Button } from '@/components/glassui'

const pages = ['Overview', 'Projects', 'Team']

export default function Example() {
  // In your app these are real links (asChild with your router's Link); here they only switch the marker.
  const [page, setPage] = React.useState('Overview')
  return (
    <Navbar position="static" aria-label="Example" className="w-full max-w-xl justify-between">
      <div className="flex min-w-0 gap-0 sm:gap-1">
        {pages.map((p) => (
          <NavbarLink key={p} href={`#${p.toLowerCase()}`} active={page === p} onClick={(e) => { e.preventDefault(); setPage(p) }}>
            {p}
          </NavbarLink>
        ))}
      </div>
      <Button size="sm" variant="dark" className="shrink-0">Sign in</Button>
    </Navbar>
  )
}

export const meta = { title: 'In the flow, with an action', description: 'position="static" places the bar in the layout instead of fixing it to the viewport. The current page gets a short accent line, not a filled pill.', scene: 'lake' }
