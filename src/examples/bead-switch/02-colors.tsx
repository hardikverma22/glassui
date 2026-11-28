'use client'
import { BeadSwitch } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="flex items-center gap-5">
      <BeadSwitch aria-label="Green" defaultChecked color="#2f8f6a" />
      <BeadSwitch aria-label="Amber" defaultChecked color="#d9822b" />
      <BeadSwitch aria-label="Violet" defaultChecked color="#6b4fa3" />
    </div>
  )
}

export const meta = { title: 'Colours', description: 'color sets the liquid that fills the track.' }
