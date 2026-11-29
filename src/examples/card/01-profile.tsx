'use client'
import { Card, CardTitle, CardDescription } from '@/components/glassui'

export default function Example() {
  return (
    <Card className="grid w-full max-w-sm gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-[linear-gradient(135deg,#9fc3dc,#f2b8a0)] font-semibold text-white">MR</span>
        <div>
          <CardTitle>Maya Rao</CardTitle>
          <CardDescription>Product designer · Lisbon</CardDescription>
        </div>
      </div>
      <div className="flex gap-2">
        {/* Plain buttons: glass controls on a glass card stack one material on another. */}
        <button type="button" className="h-9 rounded-full bg-[var(--glass-ink)] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-85">Follow</button>
        <button type="button" className="h-9 rounded-full bg-[rgb(31_42_51/0.08)] px-4 text-sm font-semibold text-[var(--glass-ink)] transition-colors hover:bg-[rgb(31_42_51/0.12)]">Message</button>
      </div>
    </Card>
  )
}

export const meta = { title: 'Profile card', description: 'Title and description pick up the adaptive ink, so text stays readable over the scene.' }
