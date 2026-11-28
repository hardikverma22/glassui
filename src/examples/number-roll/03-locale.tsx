'use client'
import { NumberRoll } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="grid justify-items-center gap-2 font-display text-3xl font-medium">
      <NumberRoll value={1234567.8} locale="de-DE" format={{ maximumFractionDigits: 1 }} />
      <NumberRoll value={0.873} format={{ style: 'percent', maximumFractionDigits: 1 }} />
      <NumberRoll value={42} suffix={<span className="ml-1 text-lg">km/h</span>} />
    </div>
  )
}

export const meta = { title: 'Locales, percent, suffix', description: 'locale formats separators the local way; suffix adds a unit.', scene: 'lake' }
