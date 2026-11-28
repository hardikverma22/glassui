'use client'
import * as React from 'react'
import { useInView } from 'motion/react'
import { NumberRoll, GlassTabs } from '@/registry/glassui'
import { cn } from '@/registry/glassui/lib/utils'
import { SITE, withOrigin } from '@/lib/docs'
import { CodeBlock } from './code-block'
import { CopyButton } from './copy-button'

const managers = [
  { id: 'pnpm', cmd: (u: string) => `pnpm dlx shadcn@latest add ${u}` },
  { id: 'npm', cmd: (u: string) => `npx shadcn@latest add ${u}` },
  { id: 'yarn', cmd: (u: string) => `yarn dlx shadcn@latest add ${u}` },
  { id: 'bun', cmd: (u: string) => `bunx --bun shadcn@latest add ${u}` },
] as const

/** A terminal with one tab per package manager, built from Glass Tabs and Glass Button. */
export function InstallTerminal({ path = '/r/glassui.json', className }: { path?: string; className?: string }) {
  const [pm, setPm] = React.useState<(typeof managers)[number]['id']>('pnpm')
  const [url, setUrl] = React.useState(`${SITE}${path}`)
  React.useEffect(() => setUrl(withOrigin(`${SITE}${path}`)), [path])
  const cmd = managers.find((m) => m.id === pm)!.cmd(url)
  return (
    <div className={cn('grid gap-3', className)}>
      {/* Controls sit on the light panel (where Glass Tabs keeps its contrast); the command below. */}
      <div className="flex items-center justify-between gap-2">
        <GlassTabs size="sm" aria-label="Package manager" value={pm} onValueChange={(v) => setPm(v as typeof pm)} options={managers.map((m) => ({ value: m.id, label: <span className="font-mono">{m.id}</span> }))} />
        <CopyButton size="sm" variant="dark" text={cmd} className="!px-1.5" chipClassName="!ml-0 !w-[5rem]" />
      </div>
      <div className="flex gap-3 rounded-2xl bg-[#18222b] px-4 py-4 font-mono text-[13px] leading-relaxed text-[#e6edf2] shadow-[0_24px_60px_-30px_rgb(20_32_42/0.6)]">
        <span aria-hidden="true" className="select-none text-[#6f8494]">$</span>
        <code className="min-w-0 break-all">{cmd}</code>
      </div>
    </div>
  )
}

const usage = `import {
  GlassBackdrop, GlassButton, LiquidSlider,
} from '@/components/glassui'

export function Mixer({ save }) {
  return (
    <GlassBackdrop scene="lake" className="p-12">
      {/* A plain panel: glass belongs to the controls, not under them. */}
      <div className="grid w-80 gap-4 rounded-3xl bg-white/80 p-6">
        <LiquidSlider aria-label="Volume" defaultValue={[62]} />
        <GlassButton
          variant="tinted"
          pendingLabel="Saving"
          successLabel="Saved"
          onAction={save}
        >
          Save mix
        </GlassButton>
      </div>
    </GlassBackdrop>
  )
}`

export function InstallSection() {
  return (
    <section aria-labelledby="install-title" className="mx-auto max-w-6xl px-4 pt-32 sm:px-6">
      <div className="rounded-[34px] bg-[linear-gradient(180deg,rgb(255_255_255/0.55),rgb(255_255_255/0.2))] p-6 shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgb(31_42_51/0.06)] sm:p-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="install-title" className="font-display text-[clamp(32px,4.4vw,56px)] font-medium leading-[1] tracking-[-0.03em]">One command, then it is your code.</h2>
          <p className="mt-4 text-slate-2">The shadcn CLI copies the engine, the shader and every component into <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[13px]">components/glassui</code>. Read it, change it, keep it.</p>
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
