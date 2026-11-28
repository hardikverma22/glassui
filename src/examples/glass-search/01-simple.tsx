'use client'
import { GlassSearch, toast } from '@/components/meniscus'

const cities = ['Lisbon', 'Kyoto', 'Mexico City', 'Reykjavík', 'Cape Town', 'Montréal', 'Seoul', 'Oslo'].map((c) => ({ value: c.toLowerCase(), label: c }))

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <GlassSearch label="Search cities" placeholder="Search cities" items={cities} maxRows={4} onSelect={(c) => toast(`Flying to ${c.label}`)} />
    </div>
  )
}

export const meta = { title: 'Simple list', description: 'Without groups there are no scope chips; the glass simply grows into the results.' }
