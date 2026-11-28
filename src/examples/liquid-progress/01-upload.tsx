'use client'
import * as React from 'react'
import { LiquidProgress, GlassButton } from '@/components/meniscus'

export default function Example() {
  const [v, setV] = React.useState(0)
  React.useEffect(() => {
    if (v === 0 || v >= 100) return
    const id = setTimeout(() => setV((x) => Math.min(100, x + 7 + Math.random() * 12)), 300)
    return () => clearTimeout(id)
  }, [v])
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex justify-between text-sm font-medium"><span>report.pdf</span><span className="tabular-nums">{Math.round(v)}%</span></div>
      <LiquidProgress aria-label="Upload" value={v} valueText={`${Math.round(v)} percent uploaded`} />
      <GlassButton size="sm" className="justify-self-start" onClick={() => setV(1)}>{v >= 100 ? 'Upload again' : 'Upload'}</GlassButton>
    </div>
  )
}

export const meta = { title: 'Upload', description: 'valueText gives screen readers a sentence instead of a bare number.' }
