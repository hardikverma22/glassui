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

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[rgb(31_42_51/0.12)] px-6 py-10 text-sm text-slate-2">
      <p>Meniscus. Open source, MIT licensed. Built with React, Radix and WebGL2.</p>
      <nav aria-label="Footer" className="flex gap-5">
        <Link className="inline-block py-1.5 hover:text-slate" href="/docs">Docs</Link>
        <Link className="inline-block py-1.5 hover:text-slate" href="/components">Components</Link>
        <Link className="inline-block py-1.5 hover:text-slate" href="/llms.txt">llms.txt</Link>
      </nav>
    </footer>
  )
}
