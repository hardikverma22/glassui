'use client'
import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { GlassBar, GlassBarLink, GlassSurface } from '@/registry/meniscus'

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
      <Link href="/" className="mr-auto flex items-center gap-2 rounded-full py-1.5 pl-2.5 pr-3 font-display text-[17px] font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-[var(--mn-focus)]">
        <span aria-hidden="true" className="size-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#2f6f96_72%)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.7)]" />
        Meniscus
      </Link>
      <div className="flex items-center">
        {links.map((l, i) => (
          <GlassBarLink key={l.href} asChild active={path === l.href || (l.href !== '/' && path.startsWith(l.href))} className={i > 1 ? 'hidden sm:inline-flex' : 'px-2.5 sm:px-3.5'}>
            <Link href={l.href}>{l.label}</Link>
          </GlassBarLink>
        ))}
      </div>
      <GlassSurface asChild interactive radius="pill" material={{ base: 'tinted', tint: [0.12, 0.16, 0.2, 0.92] }} className="hidden px-4 py-2 text-sm font-semibold text-white min-[420px]:inline-flex">
        <Link href="/docs/installation">Install</Link>
      </GlassSurface>
    </GlassBar>
  )
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[rgb(31_42_51/0.12)] px-6 py-10 text-sm text-slate-2">
      <p>Meniscus. Open source, MIT licensed. Built with React, Radix and WebGL2.</p>
      <nav aria-label="Footer" className="flex gap-5">
        <Link className="hover:text-slate" href="/docs">Docs</Link>
        <Link className="hover:text-slate" href="/components">Components</Link>
        <Link className="hover:text-slate" href="/llms.txt">llms.txt</Link>
      </nav>
    </footer>
  )
}
