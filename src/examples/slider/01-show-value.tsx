'use client'
import { Slider } from '@/components/glassui'

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <Slider aria-label="Brightness" defaultValue={[70]} showValue formatValue={(v) => `${v}%`} />
    </div>
  )
}

export const meta = { title: 'Show the value', description: 'showValue prints the value beside the track; formatValue also sets aria-valuetext.' }
