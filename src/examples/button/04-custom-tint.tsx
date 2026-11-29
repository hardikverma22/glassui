'use client'
import { Button } from '@/components/glassui'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="tinted" tint="#2f8f6a">Approve</Button>
      <Button variant="tinted" tint="#b4432c">Delete</Button>
      <Button variant="tinted" tint="#6b4fa3">Upgrade</Button>
    </div>
  )
}

export const meta = { title: 'Any colour', description: 'tint takes any CSS colour. Pick one dark enough for white text.' }
