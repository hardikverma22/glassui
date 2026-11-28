'use client'
import * as React from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { NumberRoll } from '@/registry/meniscus'
import { cn } from '@/registry/meniscus/lib/utils'
import { SITE, withOrigin } from '@/lib/docs'
import { CodeBlock } from './code-block'

const managers = [
  { id: 'pnpm', cmd: (u: string) => `pnpm dlx shadcn@latest add ${u}` },
  { id: 'npm', cmd: (u: string) => `npx shadcn@latest add ${u}` },
  { id: 'yarn', cmd: (u: string) => `yarn dlx shadcn@latest add ${u}` },
  { id: 'bun', cmd: (u: string) => `bunx --bun shadcn@latest add ${u}` },
] as const

/** A terminal with one tab per package manager. The active tab is marked by a sliding pill. */
export function InstallTerminal({ path = '/r/meniscus.json', className }: { path?: string; className?: string }) {
  const [pm, setPm] = React.useState<(typeof managers)[number]['id']>('pnpm')
  const [url, setUrl] = React.useState(`${SITE}${path}`)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => setUrl(withOrigin(`${SITE}${path}`)), [path])
  const cmd = managers.find((m) => m.id === pm)!.cmd(url)
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!n) return
    e.preventDefault()
    const j = (i + n + managers.length) % managers.length
    setPm(managers[j].id)
    tabs.current[j]?.focus()
  }
  return (
    <div className={cn('overflow-hidden rounded-2xl bg-[#18222b] text-[#e6edf2] shadow-[0_24px_60px_-30px_rgb(20_32_42/0.6)]', className)}>
      <div className="flex items-center justify-between border-b border-white/10 px-2 py-1.5">
        <div role="tablist" aria-label="Package manager" className="flex gap-0.5">
          {managers.map((m, i) => (
            <button
              key={m.id}
              ref={(n) => { tabs.current[i] = n }}
              role="tab"
              type="button"
              aria-selected={pm === m.id}
              tabIndex={pm === m.id ? 0 : -1}
              onClick={() => setPm(m.id)}
              onKeyDown={(e) => onKey(e, i)}
              className="relative rounded-lg px-3 py-1.5 font-mono text-xs text-[#9fb0bd] transition-colors hover:text-white aria-selected:text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white"
            >
              {pm === m.id && <motion.span layoutId="pm-pill" className="absolute inset-0 rounded-lg bg-white/10" transition={{ type: 'spring', bounce: 0.2, visualDuration: 0.3 }} />}
              <span className="relative">{m.id}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => { void navigator.clipboard?.writeText(cmd); setCopied(true); window.setTimeout(() => setCopied(false), 1500) }}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={copied ? 'y' : 'n'} className="inline-block" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
              {copied ? 'Copied' : 'Copy'}
            </motion.span>
          </AnimatePresence>
          <span className="sr-only"> install command</span>
        </button>
      </div>
      <div role="tabpanel" aria-label={`${pm} command`} className="flex gap-3 px-4 py-4 font-mono text-[13px] leading-relaxed">
        <span aria-hidden="true" className="select-none text-[#6f8494]">$</span>
        <code className="min-w-0 break-all">{cmd}</code>
      </div>
      <span className="sr-only" aria-live="polite">{copied ? 'Copied to clipboard' : ''}</span>
    </div>
  )
}

const usage = `import {
  GlassBackdrop, GlassCard, GlassButton, LiquidSlider,
} from '@/components/meniscus'

export function Mixer({ save }) {
  return (
    <GlassBackdrop scene="lake" className="p-12">
      <GlassCard className="grid w-80 gap-4">
        <LiquidSlider aria-label="Volume" defaultValue={[62]} />
        <GlassButton
          variant="tinted"
          pendingLabel="Saving"
          successLabel="Saved"
          onAction={save}
        >
          Save mix
        </GlassButton>
      </GlassCard>
    </GlassBackdrop>
  )
}`

export function InstallSection() {
  return (
    <section aria-labelledby="install-title" className="mx-auto max-w-6xl px-4 pt-32 sm:px-6">
      <div className="rounded-[34px] bg-[linear-gradient(180deg,rgb(255_255_255/0.55),rgb(255_255_255/0.2))] p-6 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgb(31_42_51/0.06)] sm:p-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="install-title" className="font-display text-[clamp(32px,4.4vw,56px)] font-medium leading-[1] tracking-[-0.03em]">One command, then it is your code.</h2>
          <p className="mt-4 text-slate-2">The shadcn CLI copies the engine, the shader and every component into <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[13px]">components/meniscus</code>. Read it, change it, keep it.</p>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="grid gap-4">
            <InstallTerminal />
            <p className="px-1 text-sm text-slate-2">
              Want only one piece? Every component installs on its own and pulls in the engine for you. Working with an AI agent? Point it at <a className="font-medium text-slate underline decoration-1 underline-offset-4" href="/llms.txt">llms.txt</a>.
            </p>
          </div>
          <CodeBlock label="mixer.tsx" code={usage} />
        </div>
      </div>
    </section>
  )
}

/** A figure that rolls up from zero the first time it scrolls into view. */
export function LiveFigure({ value, decimals = 0, suffix }: { value: number; decimals?: number; suffix?: string }) {
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })
  return (
    <span ref={ref}>
      <NumberRoll value={inView ? value : 0} format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }} suffix={suffix ? <span>{suffix}</span> : undefined} />
    </span>
  )
}
