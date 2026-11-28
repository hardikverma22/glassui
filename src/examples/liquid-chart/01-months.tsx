'use client'
import { LiquidChart } from '@/components/meniscus'

const data = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((label, i) => ({ label, value: [42, 51, 38, 64, 72, 58][i] }))

export default function Example() {
  return <div className="w-full max-w-md"><LiquidChart label="Signups" data={data} format={(v) => `${v}`} /></div>
}

export const meta = { title: 'Monthly', description: 'label names the chart for screen readers; each bar is a focusable point.' }
