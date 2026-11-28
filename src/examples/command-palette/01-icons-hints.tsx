'use client'
import * as React from 'react'
import { CommandPalette, GlassButton, toast } from '@/components/meniscus'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Example() {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLButtonElement>(null)
  return (
    <>
      <GlassButton ref={ref} onClick={() => setOpen(true)}>Quick actions</GlassButton>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        hotkey={false}
        originRef={ref}
        placeholder="What do you need?"
        groups={[
          { heading: 'Create', items: [
            { id: 'task', label: 'New task', hint: 'in Inbox', shortcut: 'T', icon: <Icon d="M12 5v14M5 12h14" />, onSelect: () => toast('Task created') },
            { id: 'note', label: 'New note', shortcut: 'N', icon: <Icon d="M6 3h9l3 3v15H6z" />, onSelect: () => toast('Note created') },
          ] },
          { heading: 'Go to', items: [
            { id: 'today', label: 'Today', keywords: ['agenda', 'now'], icon: <Icon d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" />, onSelect: () => toast('Opened Today') },
            { id: 'settings', label: 'Settings', keywords: ['preferences'], icon: <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />, onSelect: () => toast('Opened Settings') },
          ] },
        ]}
      />
    </>
  )
}

export const meta = { title: 'Icons, hints and keywords', description: 'keywords match words that are not in the label (try “agenda”). hotkey={false} when a page has more than one palette.' }
