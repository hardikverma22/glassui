'use client'
import { GlassButton, toast } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassButton
      onClick={() => toast('Focus streak: 7 days', {
        description: 'Your longest yet.',
        duration: 8000,
        icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 4 4 0-3-1-5 0-7z" /></svg>,
      })}
    >
      Celebrate
    </GlassButton>
  )
}

export const meta = { title: 'Custom icon and duration', description: 'Any icon, and a duration in milliseconds (Infinity keeps it).' }
