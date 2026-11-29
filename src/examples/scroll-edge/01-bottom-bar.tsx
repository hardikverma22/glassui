'use client'
import { Button, ScrollEdge } from '@/components/glassui'

const terms = Array.from({ length: 9 }, (_, i) => `Section ${i + 1}. Plain-language terms are easier to agree to: what we collect, why, and how to remove it whenever you like.`)

export default function Example() {
  return (
    <div className="relative h-72 w-full max-w-sm overflow-hidden rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1)]">
      <ScrollEdge edges="bottom" variant="hard" size={88} tint="rgb(255 255 255)" className="h-full" viewportClassName="px-5 pb-24 pt-5">
        <h3 className="font-semibold">Terms</h3>
        {terms.map((t) => <p key={t} className="mt-3 text-sm leading-relaxed text-[var(--glass-ink-muted)]">{t}</p>)}
      </ScrollEdge>
      <div className="absolute inset-x-0 bottom-4 flex justify-center"><Button variant="dark">Agree and continue</Button></div>
    </div>
  )
}

export const meta = { title: 'Under a bottom action', description: 'edges="bottom" with the hard variant: the text dissolves into the white panel before it reaches the button, and the band disappears once you reach the end.', height: 360 }
