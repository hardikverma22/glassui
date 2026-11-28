'use client'
import { DropletSegmented } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="w-full max-w-md">
      <DropletSegmented fill size="sm" aria-label="Billing" defaultValue="year" options={[{ value: 'month', label: 'Monthly' }, { value: 'year', label: 'Yearly · save 20%' }]} />
    </div>
  )
}

export const meta = { title: 'Full width', description: 'fill stretches the options to the container; size="sm" for tighter spots.' }
