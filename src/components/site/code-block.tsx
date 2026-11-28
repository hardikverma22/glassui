'use client'
import * as React from 'react'
import { cn } from '@/registry/glassui/lib/utils'
import { withOrigin } from '@/lib/docs'
import { CopyButton } from './copy-button'

export function CodeBlock({ code: raw, label, className }: { code: string; label?: string; className?: string }) {
  const [code, setCode] = React.useState(raw)
  React.useEffect(() => setCode(withOrigin(raw)), [raw])
  return (
    <div className={cn('group relative overflow-hidden rounded-2xl bg-[#18222b] text-[#e6edf2]', className)}>
      <div className="flex h-10 items-center border-b border-white/10 px-4 text-xs text-[#9fb0bd]">{label ?? 'Code'}</div>
      <pre tabIndex={0} aria-label={label ? `${label} code` : 'Code'} className="overflow-x-auto p-4 text-[13px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-white/60"><code className="font-mono">{code}</code></pre>
      <div className="absolute right-1.5 top-1">
        <CopyButton size="sm" variant="dark" text={code} className="!h-8 !px-1" chipClassName="!ml-0 !w-[5rem]" announce="Code copied" />
      </div>
    </div>
  )
}
