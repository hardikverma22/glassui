'use client'
import { GlassMenu } from '@/components/glassui'

export default function Example() {
  return (
    <GlassMenu
      items={[
        { type: 'label', label: 'Sort notes by' },
        { label: 'Date edited', shortcut: '⌥⌘1' },
        { label: 'Date created', shortcut: '⌥⌘2' },
        { label: 'Title', shortcut: '⌥⌘3' },
      ]}
    >
      Sort
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="!size-4 opacity-60"><path d="m6 9 6 6 6-6" /></svg>
    </GlassMenu>
  )
}

export const meta = { title: 'Labelled button', description: 'A text button with a section label and keyboard hints in the menu.', height: 340 }
