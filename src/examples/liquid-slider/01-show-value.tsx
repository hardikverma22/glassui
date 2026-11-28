'use client'
import { LiquidSlider } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <LiquidSlider aria-label="Brightness" defaultValue={[70]} showValue formatValue={(v) => `${v}%`} />
    </div>
  )
}

export const meta = { title: 'Show the value', description: 'showValue prints the value beside the track; formatValue also sets aria-valuetext.' }
