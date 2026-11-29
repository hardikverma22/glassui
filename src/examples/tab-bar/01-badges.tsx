'use client'
import * as React from 'react'
import { TabBar } from '@/components/glassui'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Example() {
  const [tab, setTab] = React.useState('library')
  return (
    <div className="grid w-full justify-items-center gap-4">
      <p className="text-sm text-[var(--glass-ink-muted)]">Showing: <span className="font-semibold text-[var(--glass-ink)]">{tab}</span></p>
      <TabBar
        aria-label="Music"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'listen', label: 'Listen', icon: <Icon d="M8 5.5v13l10.5-6.5z" /> },
          { value: 'library', label: 'Library', icon: <Icon d="M5 4h3v16H5zM10.5 4h3v16h-3zM16 5l3 .8-3.6 14.5-3-.8z" /> },
          { value: 'radio', label: 'Radio', icon: <Icon d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14" /> },
          { value: 'inbox', label: 'Inbox', icon: <Icon d="M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6z" />, badge: 12 },
        ]}
      />
    </div>
  )
}

export const meta = { title: 'Press and drag across', description: 'Press any tab and slide: the lens follows your finger as clear glass and settles on the tab you let go over. Badges are read with their tab.' }
