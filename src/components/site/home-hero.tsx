'use client'
import * as React from 'react'
import Link from 'next/link'
import { GlassBackdrop, GlassSurface, Toaster, type SceneName } from '@/registry/meniscus'
import { StillApp } from '@/components/still/still-app'
import { SITE, withOrigin } from '@/lib/docs'

export function HomeHero() {
  const [scene, setScene] = React.useState<SceneName>('sky')
  const [copied, setCopied] = React.useState(false)
  const [cmd, setCmd] = React.useState(`npx shadcn@latest add ${SITE}/r/meniscus.json`)
  React.useEffect(() => setCmd((c) => withOrigin(c)), [])
  return (
    <>
      <GlassBackdrop scene={scene} className="mx-2 mt-2 overflow-hidden rounded-[34px] sm:mx-3 sm:mt-3">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pb-10 pt-32 text-center sm:px-6 sm:pt-36">
          <h1 className="max-w-[13ch] font-display text-[clamp(44px,7vw,96px)] font-medium leading-[0.95] tracking-[-0.035em] text-slate [font-variation-settings:'opsz'_96]">
            Glass you can read through.
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg text-slate-2">
            Liquid glass components for React with real refraction, spring physics and contrast that holds over any background.
            The focus app below is built entirely from them. Try it.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <GlassSurface material="frosted" radius={16} className="flex items-center gap-3 py-1.5 pl-4 pr-1.5">
              <code className="max-w-[60vw] truncate font-mono text-[13px] text-slate">{cmd}</code>
              <button type="button" onClick={() => { void navigator.clipboard?.writeText(cmd); setCopied(true); window.setTimeout(() => setCopied(false), 1500) }} className="rounded-xl bg-[rgb(255_255_255/0.6)] px-3 py-1.5 text-[13px] font-medium hover:bg-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">
                {copied ? 'Copied' : 'Copy'}<span className="sr-only"> install command</span>
              </button>
            </GlassSurface>
            <GlassSurface asChild interactive radius="pill" material={{ base: 'tinted', tint: [0.12, 0.16, 0.2, 0.92] }} className="px-5 py-3 text-sm font-semibold text-white">
              <Link href="/components">Browse components</Link>
            </GlassSurface>
          </div>
          <div className="mt-16 w-full max-w-5xl text-left">
            <StillApp scene={scene} onSceneChange={setScene} />
          </div>
          <GlassSurface material="frosted" adaptive radius="pill" className="mt-6 px-4 py-2 text-sm text-[var(--mn-ink,#1f2a33)]">
            <p>Still saves your tasks and settings in this browser. <Link href="/app" className="font-semibold underline decoration-1 underline-offset-4">Open it full screen</Link></p>
          </GlassSurface>
        </div>
      </GlassBackdrop>
      <Toaster />
    </>
  )
}
