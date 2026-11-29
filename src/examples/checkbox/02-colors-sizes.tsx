'use client'
import { Checkbox } from '@/components/glassui'

export default function Example() {
  return (
    <div className="flex items-center gap-5">
      <Checkbox aria-label="Small" size={18} defaultChecked />
      <Checkbox aria-label="Default" defaultChecked color="#2f8f6a" />
      <Checkbox aria-label="Large" size={30} defaultChecked color="#d9822b" />
      <Checkbox aria-label="Mixed" size={30} defaultChecked="indeterminate" />
    </div>
  )
}

export const meta = { title: 'Colours, sizes, mixed', description: 'size in px, any color, and the indeterminate state.' }
