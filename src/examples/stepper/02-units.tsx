'use client'
import { Stepper } from '@/components/glassui'

export default function Example() {
  return (
    <div className="grid justify-items-end gap-4">
      <Stepper label="Focus" unit="min" defaultValue={25} min={5} max={120} step={5} formatValue={(v) => `${v} minutes`} />
      <Stepper label="Volume" defaultValue={0.6} min={0} max={1} step={0.05} format={{ style: 'percent' }} />
    </div>
  )
}

export const meta = { title: 'Units and formats', description: 'unit sits after the value; format takes Intl.NumberFormat options. Shift-press, Shift+arrow or Page Up/Down jumps ten steps.' }
