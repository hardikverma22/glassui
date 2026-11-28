'use client'
import * as React from 'react'
import { cn } from '@/registry/meniscus/lib/utils'
import { withOrigin } from '@/lib/docs'

export function CodeBlock({ code: raw, label, className }: { code: string; label?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false)
  const [code, setCode] = React.useState(raw)
  React.useEffect(() => setCode(withOrigin(raw)), [raw])
  return (
    <div className={cn('group relative overflow-hidden rounded-2xl bg-[#18222b] text-[#e6edf2]', className)}>
      {label && <div className="border-b border-white/10 px-4 py-2 text-xs text-[#9fb0bd]">{label}</div>}
      <pre tabIndex={0} aria-label={label ? `${label} code` : 'Code'} className={cn('overflow-x-auto p-4 text-[13px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-white/60', !label && 'pr-20')}><code className="font-mono">{code}</code></pre>
      <button
        type="button"
        onClick={() => { void navigator.clipboard?.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1500) }}
        className="absolute right-2 top-2 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white"
      >
        {copied ? 'Copied' : 'Copy'}
        <span className="sr-only"> code</span>
      </button>
      <span className="sr-only" aria-live="polite">{copied ? 'Copied to clipboard' : ''}</span>
    </div>
  )
}
