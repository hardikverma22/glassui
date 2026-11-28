'use client'
import * as React from 'react'
import { GlassDock } from '@/components/meniscus'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

const apps = [
  ['mail', 'Mail', 'M4 6h16v12H4zM4 7l8 6 8-6'],
  ['photos', 'Photos', 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4'],
  ['music', 'Music', 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  ['maps', 'Maps', 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z'],
] as const

export default function Example() {
  const [active, setActive] = React.useState('mail')
  return (
    <GlassDock
      aria-label="Apps"
      size={56}
      magnification={1.5}
      items={apps.map(([id, label, d]) => ({ id, label, icon: <Icon d={d} />, active: active === id, onSelect: () => setActive(id) }))}
    />
  )
}

export const meta = { title: 'Bigger icons, more swell', description: 'size sets the icon size and magnification how far they swell.', scene: 'lake' }
