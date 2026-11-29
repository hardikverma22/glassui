'use client'
import { ProgressRing } from '@/components/glassui'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <ProgressRing aria-label="Move" value={72} size={100} color="#d9822b"><span className="font-semibold">72%</span></ProgressRing>
      <ProgressRing aria-label="Focus" value={45} size={100}><span className="font-semibold">45%</span></ProgressRing>
      <ProgressRing aria-label="Sleep" value={90} size={100} thickness={6} color="#6b4fa3"><span className="font-semibold">90%</span></ProgressRing>
    </div>
  )
}

export const meta = { title: 'Rings', description: 'size, thickness and color; put anything in the middle.' }
