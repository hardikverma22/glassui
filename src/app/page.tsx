import Link from 'next/link'
import { SiteBar, SiteFooter } from '@/components/site/site-bar'
import { HomeHero } from '@/components/site/home-hero'
import { DemoStage } from '@/components/site/demos'
import { docs } from '@/lib/docs'

const principles = [
  {
    title: 'Accessible first',
    body: 'Behaviour comes from Radix and cmdk: keyboard support, focus management and ARIA roles. Glass is a decorative layer that is never focused or clicked. Text on glass keeps 4.5:1 contrast because the tint adapts to what is behind it.',
  },
  {
    title: 'Code you own',
    body: 'Install with the shadcn CLI and the source lands in your project: the engine, the shader and every component. Read it, change it, keep it. Components compose with asChild, className and data attributes.',
  },
  {
    title: 'Fast when it matters, idle when it does not',
    body: 'One WebGL2 context draws every surface on the page. A surface redraws only when its shape, its backdrop or the light changes; when nothing moves, the loop stops. Off-screen glass costs nothing.',
  },
  {
    title: 'Never a blank box',
    body: 'Without WebGL2 you get frosted CSS glass. With reduced transparency or more contrast you get solid surfaces, and with reduced motion springs jump to rest. Forced colours use system colours.',
  },
]

export default function Home() {
  const highlights = ['droplet-segmented', 'magnifier-lens', 'liquid-slider', 'glass-dock', 'merge-toasts', 'number-roll', 'lens-picker', 'liquid-chart', 'bubble-checkbox']
  const components = highlights.map((h) => docs.find((d) => d.slug === h)!).filter(Boolean)
  const total = docs.filter((d) => d.kind === 'component').length
  return (
    <>
      <SiteBar />
      <main id="main">
        <HomeHero />

        <section aria-labelledby="components-title" className="mx-auto max-w-6xl px-4 pt-28 sm:px-6">
          <div className="grid gap-4 md:grid-cols-[1fr_1.2fr] md:items-end">
            <h2 id="components-title" className="font-display text-[clamp(32px,4vw,52px)] font-medium leading-[1.02] tracking-[-0.03em]">Every part of Still is a component you can install.</h2>
            <p className="max-w-[56ch] text-slate-2 md:justify-self-end">Each one solves a real interface problem first, then adds the glass. Try them here: they are live, and they work with a keyboard.</p>
          </div>
          <ul className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {components.map((d) => (
              <li key={d.slug} className="grid gap-3">
                <DemoStage slug={d.slug} className="h-64" />
                <div className="px-1">
                  <h3 className="font-display text-lg font-medium tracking-tight">
                    <Link href={`/docs/${d.slug}`} className="inline-block py-1 hover:underline hover:decoration-1 hover:underline-offset-4">{d.name}</Link>
                  </h3>
                  <p className="mt-1 text-[15px] text-slate-2">{d.summary}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-12">
            <Link href="/components" className="inline-flex items-center gap-2 rounded-full border border-[rgb(31_42_51/0.2)] px-5 py-3 text-sm font-semibold hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-focus)]">See all {total} components</Link>
          </p>
        </section>

        <section aria-labelledby="principles-title" className="mx-auto max-w-6xl px-4 pt-32 sm:px-6">
          <h2 id="principles-title" className="max-w-[18ch] font-display text-[clamp(32px,4vw,52px)] font-medium leading-[1.02] tracking-[-0.03em]">Built like the components you already trust.</h2>
          <dl className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
            {principles.map((p) => (
              <div key={p.title} className="border-t border-[rgb(31_42_51/0.14)] pt-5">
                <dt className="font-display text-xl font-medium tracking-tight">{p.title}</dt>
                <dd className="mt-2 max-w-[54ch] text-[15px] leading-relaxed text-slate-2">{p.body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-16 flex flex-wrap gap-3">
            <Link href="/docs/installation" className="rounded-full bg-slate px-5 py-3 text-sm font-semibold text-white hover:bg-[#2b3945] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-focus)]">Read the installation guide</Link>
            <Link href="/tuner" className="rounded-full border border-[rgb(31_42_51/0.2)] px-5 py-3 text-sm font-semibold hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-focus)]">Tune your own glass</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
