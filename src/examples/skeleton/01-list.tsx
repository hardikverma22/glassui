'use client'
import * as React from 'react'
import { SkeletonBlock, Button } from '@/components/glassui'

export default function Example() {
  const [loading, setLoading] = React.useState(true)
  return (
    <div className="grid w-full max-w-sm gap-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          {loading ? <SkeletonBlock className="size-10" radius="pill" /> : <span className="grid size-10 place-items-center rounded-full bg-white/70 font-semibold">{'ANS'[i]}</span>}
          <div className="grid flex-1 gap-2">
            {loading ? <><SkeletonBlock className="h-3 w-2/3" /><SkeletonBlock className="h-3 w-1/3" /></> : <><p className="text-sm font-medium">{['Ada Kim', 'Noah Patel', 'Sam Lee'][i]}</p><p className="text-xs text-[var(--glass-ink-muted)]">Online</p></>}
          </div>
        </div>
      ))}
      <Button size="sm" className="justify-self-start" onClick={() => setLoading((v) => !v)}>{loading ? 'Show content' : 'Show placeholders'}</Button>
    </div>
  )
}

export const meta = { title: 'Placeholder list', description: 'SkeletonBlock lines and avatars keep the layout steady while data loads.' }
