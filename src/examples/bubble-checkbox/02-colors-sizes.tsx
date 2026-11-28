'use client'
import { BubbleCheckbox } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="flex items-center gap-5">
      <BubbleCheckbox aria-label="Small" size={18} defaultChecked />
      <BubbleCheckbox aria-label="Default" defaultChecked color="#2f8f6a" />
      <BubbleCheckbox aria-label="Large" size={30} defaultChecked color="#d9822b" />
      <BubbleCheckbox aria-label="Mixed" size={30} defaultChecked="indeterminate" />
    </div>
  )
}

export const meta = { title: 'Colours, sizes, mixed', description: 'size in px, any color, and the indeterminate state.' }
