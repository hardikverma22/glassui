'use client'
import { SegmentedControl } from '@/components/meniscus'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Example() {
  return (
    <SegmentedControl
      aria-label="Layout"
      defaultValue="grid"
      options={[
        { value: 'list', label: 'List', icon: <Icon d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /> },
        { value: 'grid', label: 'Grid', icon: <Icon d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /> },
        { value: 'board', label: 'Board', icon: <Icon d="M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z" /> },
      ]}
    />
  )
}

export const meta = { title: 'With icons', description: 'Each option can carry an icon next to its label.' }
