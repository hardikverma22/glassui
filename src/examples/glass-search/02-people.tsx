'use client'
import { GlassSearch, toast } from '@/components/meniscus'

const people = [
  { value: 'ada', label: 'Ada Kim', group: 'Design', hint: 'Lead' },
  { value: 'noah', label: 'Noah Patel', group: 'Engineering', hint: 'Backend' },
  { value: 'lena', label: 'Lena Ortiz', group: 'Engineering', hint: 'iOS' },
  { value: 'sam', label: 'Sam Lee', group: 'Design', hint: 'Brand' },
  { value: 'iris', label: 'Iris Chen', group: 'Product', keywords: ['pm'] },
]

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <GlassSearch label="Find a teammate" placeholder="Find a teammate" items={people} onSelect={(p) => toast(`Messaging ${p.label}`)} emptyText="No one by that name" />
    </div>
  )
}

export const meta = { title: 'Teammates with scopes', description: 'Groups become chips that narrow the search; hint shows on the right.', scene: 'dusk' }
