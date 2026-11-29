import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteBar, SiteFooter } from '@/components/site/site-bar'
import { DemoStage } from '@/components/site/demos'
import { docs, docBySlug } from '@/lib/docs'
import { ToasterMount } from '@/components/site/toaster-mount'
import type { SceneName } from '@/registry/glassui'

export const metadata: Metadata = { title: 'Components', description: 'Every Glass UI glass component, live.' }

const groups: { title: string; blurb: string; scene: SceneName; slugs: string[] }[] = [
  { title: 'Foundations', blurb: 'The glass itself, and the scene it bends.', scene: 'stage', slugs: ['surface', 'backdrop'] },
  { title: 'Controls', blurb: 'Pressing, dragging and choosing.', scene: 'dawn', slugs: ['button', 'slider', 'tabs', 'switch', 'checkbox', 'input', 'select', 'menu', 'stepper', 'picker'] },
  { title: 'Feedback and data', blurb: 'Progress, numbers and notifications.', scene: 'paper', slugs: ['progress', 'number-roll', 'chart', 'toast', 'island', 'skeleton', 'gauge'] },
  { title: 'Overlays', blurb: 'Surfaces that pour out of what you pressed.', scene: 'dusk', slugs: ['tooltip', 'popover', 'dialog', 'sheet', 'context-menu', 'command-palette'] },
  { title: 'Navigation and surfaces', blurb: 'Bars, cards, docks and lenses.', scene: 'dawn', slugs: ['navbar', 'tab-bar', 'page-control', 'scroll-edge', 'search', 'card', 'dock', 'magnifier'] },
]

export default function Page() {
  return (
    <>
      <SiteBar />
      <main id="main" className="mx-auto max-w-6xl px-4 pt-32 sm:px-6">
        <h1 className="font-display text-[clamp(40px,5vw,64px)] font-medium tracking-[-0.03em]">Components</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-slate-2">Thirty-one components on two foundations, grouped by the job they do. Every one is live: press, drag and tab through them.</p>
        {groups.map((g) => (
          <section key={g.title} aria-labelledby={`g-${g.scene}-${g.title}`} className="mt-16">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[rgb(31_42_51/0.12)] pb-3">
              <h2 id={`g-${g.scene}-${g.title}`} className="font-display text-2xl font-medium tracking-tight">{g.title}</h2>
              <p className="text-[15px] text-slate-2">{g.blurb}</p>
            </div>
            <ul className="mt-8 grid gap-x-5 gap-y-12 md:grid-cols-2">
              {[...g.slugs].sort((a, b) => (docBySlug(a)?.name ?? a).localeCompare(docBySlug(b)?.name ?? b)).map((slug) => {
                const d = docs.find((x) => x.slug === slug)!
                return (
                  <li key={d.slug} className="grid gap-3">
                    <DemoStage slug={d.slug} scene={g.scene} className="h-72" compact />
                    <div className="flex items-start justify-between gap-4 px-1">
                      <div>
                        <h3 className="font-display text-xl font-medium tracking-tight">{d.name}</h3>
                        <p className="mt-1 text-[15px] text-slate-2">{d.summary}</p>
                      </div>
                      <Link href={`/docs/${d.slug}`} className="mt-0.5 shrink-0 self-start rounded-full border border-[rgb(31_42_51/0.18)] px-4 py-2 text-sm font-medium hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]">Docs<span className="sr-only"> for {d.name}</span></Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </main>
      <ToasterMount />
      <SiteFooter />
    </>
  )
}
