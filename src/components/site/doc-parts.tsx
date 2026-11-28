'use client'
import * as React from 'react'
import { DemoStage } from './demos'
import { CodeBlock } from './code-block'
import { GlassBackdrop, type SceneName } from '@/registry/glassui'
import { cn } from '@/registry/glassui/lib/utils'
import { withOrigin } from '@/lib/docs'

/** Live preview and its code, behind two tabs, in one framed card. */
/** Preview / Code tabs around any live example. */
function PreviewTabs({ file, code, children }: { file: string; code: string; children: React.ReactNode }) {
  const [tab, setTab] = React.useState<'preview' | 'code'>('preview')
  const id = React.useId()
  return (
    <div className="overflow-hidden rounded-[22px] border border-[rgb(31_42_51/0.1)] bg-white/40 shadow-[0_1px_0_rgb(255_255_255/0.8)_inset]">
      <div className="flex items-center justify-between gap-3 border-b border-[rgb(31_42_51/0.08)] px-2 py-1.5">
        <div role="tablist" aria-label="Example" className="flex gap-1">
          {(['preview', 'code'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              id={`${id}-${t}`}
              aria-selected={tab === t}
              aria-controls={`${id}-${t}-panel`}
              onClick={() => setTab(t)}
              onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = t === 'preview' ? 'code' : 'preview'; setTab(n); document.getElementById(`${id}-${n}`)?.focus() } }}
              tabIndex={tab === t ? 0 : -1}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-2 transition-colors hover:text-slate aria-selected:bg-white aria-selected:text-slate aria-selected:shadow-[0_1px_3px_rgb(31_42_51/0.12)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]"
            >
              {t === 'preview' ? 'Preview' : 'Code'}
            </button>
          ))}
        </div>
        <span className="min-w-0 truncate pr-2 font-mono text-xs text-slate-2">{file}</span>
      </div>
      <div role="tabpanel" id={`${id}-preview-panel`} aria-labelledby={`${id}-preview`} hidden={tab !== 'preview'}>{children}</div>
      <div role="tabpanel" id={`${id}-code-panel`} aria-labelledby={`${id}-code`} hidden={tab !== 'code'}>
        <CodeBlock code={code} label="tsx" className="rounded-none" />
      </div>
    </div>
  )
}

export function DocPreview({ slug, code, file }: { slug: string; code: string; file: string }) {
  return <PreviewTabs file={file} code={code}><DemoStage slug={slug} className="min-h-80 rounded-none" /></PreviewTabs>
}

/** One example from src/examples: the live component over a scene, and its exact source. */
export function ExampleFrame({ file, code, scene = 'studio', height, children }: { file: string; code: string; scene?: string; height?: number; children: React.ReactNode }) {
  return (
    <PreviewTabs file={file} code={code}>
      {scene === 'none'
        // Examples that bring their own backdrop (magnifier, custom scenes) sit on a plain surface.
        ? <div className="grid min-h-56 place-items-center bg-[linear-gradient(180deg,#eef2f5,#e3e9ed)] p-6 sm:p-8" style={height ? { minHeight: height } : undefined}>{children}</div>
        : <GlassBackdrop scene={scene as SceneName} className="grid min-h-56 place-items-center overflow-hidden p-6 sm:p-8" style={height ? { minHeight: height } : undefined}>{children}</GlassBackdrop>}
    </PreviewTabs>
  )
}

/** "On this page" with the current section highlighted as you scroll. */
export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = React.useState(items[0]?.id)
  React.useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (vis[0]) setActive(vis[0].target.id)
    }, { rootMargin: '-90px 0px -65% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [items])
  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="mb-3 text-xs font-semibold text-slate-2">On this page</p>
      <ul className="relative grid border-l border-[rgb(31_42_51/0.12)]">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? 'location' : undefined}
              className={cn('-ml-px block border-l-2 py-1.5 pl-3 text-slate-2 transition-colors hover:text-slate', active === i.id ? 'border-[var(--glass-accent)] font-medium text-slate' : 'border-transparent')}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
      <a href="#top" className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-2 hover:text-slate">↑ Back to top</a>
    </nav>
  )
}

/** Copies the whole page as Markdown, for pasting into an AI assistant or notes. */
export function CopyPage({ markdown }: { markdown: string }) {
  const [done, setDone] = React.useState(false)
  return (
    <button
      type="button"
      onClick={() => { void navigator.clipboard?.writeText(withOrigin(markdown)); setDone(true); window.setTimeout(() => setDone(false), 1500) }}
      className="inline-flex items-center gap-2 rounded-full border border-[rgb(31_42_51/0.14)] bg-white/50 px-3.5 py-1.5 text-[13px] font-medium hover:bg-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]"
    >
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
      {done ? 'Copied' : 'Copy page'}
      <span className="sr-only" aria-live="polite">{done ? 'Page copied as Markdown' : ''}</span>
    </button>
  )
}
