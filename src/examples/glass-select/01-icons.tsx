'use client'
import { GlassSelect } from '@/components/meniscus'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Example() {
  return (
    <GlassSelect
      label="Sound"
      defaultValue="rain"
      options={[
        { value: 'rain', label: 'Rain', icon: <Icon d="M7 15a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A3.5 3.5 0 1 1 17 15M8 19l1-2M12 20l1-2M16 19l1-2" /> },
        { value: 'cafe', label: 'Café', icon: <Icon d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3" /> },
        { value: 'waves', label: 'Waves', icon: <Icon d="M2 12c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" /> },
        { value: 'fire', label: 'Fire', icon: <Icon d="M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 4 4 0-3-1-5 0-7z" /> },
      ]}
    />
  )
}

export const meta = { title: 'With icons', description: 'Each option can carry an icon; the chosen one shows in the field.', height: 400 }
