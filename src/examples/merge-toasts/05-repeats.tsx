'use client'
import { GlassButton, toast } from '@/components/glassui'

export default function Example() {
  return (
    <GlassButton onClick={() => toast('Message queued', { description: 'It will send when you are back online.' })}>
      Send while offline
    </GlassButton>
  )
}

export const meta = { title: 'Repeats count up', description: 'Press it a few times. The same toast again doesn’t stack a copy: it comes to the front with a count and its timer restarts. Pass dedupe: false to stack copies anyway.' }
