'use client'
import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { GlassBar, GlassBarLink, GlassSurface, GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassPopoverClose } from '@/registry/meniscus'
import { LogoMark } from './logo'

const links = [
  { href: '/components', label: 'Components' },
  { href: '/docs', label: 'Docs' },
  { href: '/tuner', label: 'Tuner' },
  { href: '/app', label: 'Still' },
]

export function SiteBar() {
  const path = usePathname()
  return (
    <GlassBar hideOnScroll aria-label="Main">
      <Link href="/" className="mr-auto flex items-center gap-2 rounded-full py-1.5 pl-2.5 pr-3 font-display text-[17px] font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">
        <LogoMark className="size-[22px]" />
        Meniscus
      </Link>
      <div className="hidden items-center sm:flex">
        {links.map((l) => (
          <GlassBarLink key={l.href} asChild active={path === l.href || (l.href !== '/' && path.startsWith(l.href))}>
            <Link href={l.href}>{l.label}</Link>
          </GlassBarLink>
        ))}
      </div>
      <GlassSurface asChild interactive radius="pill" material={{ base: 'tinted', tint: [0.12, 0.16, 0.2, 0.92] }} className="px-4 py-2 text-sm font-semibold text-white">
        <Link href="/docs/installation">Install</Link>
      </GlassSurface>
      {/* Phones: every page stays one tap away. */}
      <GlassPopover>
        <GlassPopoverTrigger className="grid size-10 place-items-center rounded-full outline-none hover:bg-white/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)] sm:hidden" aria-label="Open menu">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 8h16M4 16h16" /></svg>
        </GlassPopoverTrigger>
        <GlassPopoverContent align="end" className="w-56 p-2">
          <nav aria-label="Pages" className="grid">
            {links.map((l) => (
              <GlassPopoverClose key={l.href} asChild>
                <Link href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined} className="rounded-2xl px-4 py-3 text-[15px] font-medium hover:bg-white/50 aria-[current=page]:bg-white/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">{l.label}</Link>
              </GlassPopoverClose>
            ))}
          </nav>
        </GlassPopoverContent>
      </GlassPopover>
    </GlassBar>
  )
}

const footerCols: { title: string; links: [string, string][] }[] = [
  { title: 'Docs', links: [['Introduction', '/docs'], ['Installation', '/docs/installation'], ['Glass Surface', '/docs/glass-surface'], ['Glass Backdrop', '/docs/glass-backdrop']] },
  { title: 'Components', links: [['All components', '/components'], ['Glass Button', '/docs/glass-button'], ['Segmented Control', '/docs/segmented-control'], ['Liquid Slider', '/docs/liquid-slider'], ['Merge Toasts', '/docs/merge-toasts'], ['Command Palette', '/docs/command-palette']] },
  { title: 'Resources', links: [['Glass tuner', '/tuner'], ['Still demo app', '/app'], ['llms.txt', '/llms.txt']] },
]

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 w-full max-w-6xl border-t border-[rgb(31_42_51/0.12)] px-6 text-sm">
      <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <Link href="/" className="inline-flex w-fit items-center gap-2 font-display text-lg font-medium text-slate"><LogoMark className="size-6" /> Meniscus</Link>
          <p className="max-w-[34ch] text-slate-2">Liquid glass components for React. Real refraction, springs that settle, text that stays readable.</p>
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[rgb(31_42_51/0.12)] bg-white/50 px-3 py-1 text-xs text-slate-2">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#2f8f6a]" /> v0.1 · 21 components
          </p>
        </div>
        {footerCols.map((c) => (
          <nav key={c.title} aria-label={c.title} className="grid content-start gap-1">
            <p className="mb-2 font-semibold text-slate">{c.title}</p>
            {c.links.map(([label, href]) => <Link key={href} className="w-fit py-1 text-slate-2 transition-colors hover:text-slate" href={href}>{label}</Link>)}
          </nav>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgb(31_42_51/0.08)] py-6 text-xs text-slate-2">
        <p>Open source, MIT licensed.</p>
        <p className="font-mono">React · Radix · WebGL2 · Motion</p>
      </div>
    </footer>
  )
}
