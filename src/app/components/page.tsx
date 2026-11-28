import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteBar, SiteFooter } from '@/components/site/site-bar'
import { DemoStage } from '@/components/site/demos'
import { docs } from '@/lib/docs'
import { ToasterMount } from '@/components/site/toaster-mount'

export const metadata: Metadata = { title: 'Components', description: 'Every Meniscus glass component, live.' }

export default function Page() {
  return (
    <>
      <SiteBar />
      <main id="main" className="mx-auto max-w-6xl px-4 pt-32 sm:px-6">
        <h1 className="font-display text-[clamp(40px,5vw,64px)] font-medium tracking-[-0.03em]">Components</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-slate-2">Two foundations and twenty components. Every one is live: press, drag and tab through them.</p>
        <ul className="mt-12 grid gap-x-5 gap-y-12 md:grid-cols-2">
          {docs.map((d) => (
            <li key={d.slug} className="grid gap-3">
              <DemoStage slug={d.slug} className="h-72" />
              <div className="flex items-start justify-between gap-4 px-1">
                <div>
                  <h2 className="font-display text-xl font-medium tracking-tight">{d.name}</h2>
                  <p className="mt-1 text-[15px] text-slate-2">{d.summary}</p>
                </div>
                <Link href={`/docs/${d.slug}`} className="mt-0.5 shrink-0 self-start rounded-full border border-[rgb(31_42_51/0.18)] px-4 py-2 text-sm font-medium hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-[var(--mn-focus)]">Docs<span className="sr-only"> for {d.name}</span></Link>
              </div>
            </li>
          ))}
        </ul>
      </main>
      <ToasterMount />
      <SiteFooter />
    </>
  )
}
