import Link from 'next/link'
import { SiteBar, SiteFooter } from '@/components/site/site-bar'
import { HomeHero, HomeStill } from '@/components/site/home-hero'
import { DemoStage } from '@/components/site/demos'
import { InstallSection, LiveFigure } from '@/components/site/home-sections'
import { docs } from '@/lib/docs'

// Three facts about the library, each one checked by a test.
const figures = [
  { value: 1, unit: 'WebGL context', title: 'However many surfaces', body: 'One renderer draws every piece of glass on the page into its own canvas, so you never hit the browser’s context limit.' },
  { value: 4.5, decimals: 1, suffix: ':1', unit: 'text contrast', title: 'Readable over anything', body: 'Glass that carries text samples what is behind it and raises its tint until the words pass WCAG AA.' },
  { value: 23, unit: 'components', title: 'Each with live examples', body: 'Every component has its own page with working examples and their exact source, ready to copy.' },
]

export default function Home() {
  const highlights = ['glass-tabs', 'magnifier-lens', 'liquid-slider', 'glass-dock', 'merge-toasts', 'liquid-chart']
  const components = highlights.map((h) => docs.find((d) => d.slug === h)!).filter(Boolean)
  const all = docs.filter((d) => d.kind === 'component')
  return (
    <>
      <SiteBar />
      <main id="main">
        <HomeHero />
        <HomeStill />

        <section aria-labelledby="index-title" className="mx-auto max-w-4xl px-4 pt-36 text-center sm:px-6">
          <h2 id="index-title" className="font-display text-[clamp(28px,3.6vw,46px)] font-medium leading-[1.1] tracking-[-0.025em] text-balance">
            Twenty-three components. <span className="text-slate-2">Each one fixes something glass usually breaks: text you can’t read, focus you can’t see, motion that never settles.</span>
          </h2>
          <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-x-5 gap-y-2 text-[15px]">
            {all.map((d) => (
              <li key={d.slug}><Link href={`/docs/${d.slug}`} className="inline-block py-1 text-slate-2 transition-colors hover:text-slate">{d.name}</Link></li>
            ))}
            <li><Link href="/components" className="inline-flex items-center gap-1 py-1 font-medium text-slate">All components <span aria-hidden="true">→</span></Link></li>
          </ul>
        </section>

        <section aria-labelledby="try-title" className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
          <h2 id="try-title" className="sr-only">Try them</h2>
          <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {components.map((d) => (
              <li key={d.slug} className="grid gap-3">
                <DemoStage slug={d.slug} className="h-64" compact />
                <div className="px-1">
                  <h3 className="font-display text-lg font-medium tracking-tight">
                    <Link href={`/docs/${d.slug}`} className="inline-block py-1 hover:underline hover:decoration-1 hover:underline-offset-4">{d.name}</Link>
                  </h3>
                  <p className="mt-1 text-[15px] text-slate-2">{d.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="engine-title" className="mx-auto max-w-6xl px-4 pt-36 sm:px-6">
          <h2 id="engine-title" className="mx-auto max-w-[20ch] text-center font-display text-[clamp(32px,4.4vw,56px)] font-medium leading-[1] tracking-[-0.03em]">An engine that stays out of the way.</h2>
          <dl className="mt-16 grid gap-px overflow-hidden rounded-[28px] bg-[rgb(31_42_51/0.1)] md:grid-cols-3">
            {figures.map((f) => (
              <div key={f.unit} className="grid content-start gap-3 bg-[var(--mist,#e7ecef)] p-8 text-center">
                <dt className="grid gap-1">
                  <span className="text-xs font-medium text-slate-2">{f.unit}</span>
                  <span className="font-display text-[clamp(64px,8vw,104px)] font-medium leading-none tracking-[-0.04em] tabular-nums text-slate"><LiveFigure value={f.value} decimals={f.decimals} suffix={f.suffix} /></span>
                  <span className="mt-3 font-display text-lg font-medium tracking-tight text-slate">{f.title}</span>
                </dt>
                <dd className="mx-auto max-w-[34ch] text-[15px] leading-relaxed text-slate-2">{f.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-8 max-w-[62ch] text-center text-[15px] text-slate-2">
            Behaviour comes from Radix and cmdk, so keyboard, focus and ARIA work like the components you already trust. Without WebGL2 you get frosted CSS glass, never a blank box.
          </p>
        </section>

        <InstallSection />
      </main>
      <SiteFooter />
    </>
  )
}
