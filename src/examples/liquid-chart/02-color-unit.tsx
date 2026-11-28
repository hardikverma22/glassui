'use client'
import { LiquidChart } from '@/components/meniscus'

const data = [{ label: 'Rain', value: 4.2 }, { label: 'Café', value: 2.6 }, { label: 'Waves', value: 6.1 }, { label: 'Fire', value: 1.4 }]

export default function Example() {
  return <div className="w-full max-w-sm"><LiquidChart label="Listening by sound" unit="h" max={8} height={160} color="#2f8f6a" data={data} /></div>
}

export const meta = { title: 'Colour, unit, max', description: 'max fixes the scale so charts can be compared.', scene: 'dusk' }
