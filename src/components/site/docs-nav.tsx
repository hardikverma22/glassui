'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { docs } from '@/lib/docs'
import { cn } from '@/registry/glassui/lib/utils'

export function DocsNav() {
  const path = usePathname()
  const item = (href: string, label: string) => (
    <li key={href}>
      <Link href={href} aria-current={path === href ? 'page' : undefined} className={cn('block rounded-xl px-3 py-1.5 text-[15px] text-slate-2 hover:bg-white/50 hover:text-slate focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]', path === href && 'bg-white/60 font-medium text-slate')}>{label}</Link>
    </li>
  )
  return (
    <nav aria-label="Docs" className="text-sm">
      <p className="px-3 pb-1 text-xs font-semibold text-slate-2">Getting started</p>
      <ul className="mb-5 grid gap-0.5">{item('/docs', 'Introduction')}{item('/docs/installation', 'Installation')}</ul>
      <p className="px-3 pb-1 text-xs font-semibold text-slate-2">Foundations</p>
      <ul className="mb-5 grid gap-0.5">{docs.filter((d) => d.kind === 'foundation').map((d) => item(`/docs/${d.slug}`, d.name))}</ul>
      <p className="px-3 pb-1 text-xs font-semibold text-slate-2">Components</p>
      <ul className="grid gap-0.5">{docs.filter((d) => d.kind === 'component').map((d) => item(`/docs/${d.slug}`, d.name))}</ul>
    </nav>
  )
}
