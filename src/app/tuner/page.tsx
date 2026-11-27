import type { Metadata } from 'next'
import { SiteBar, SiteFooter } from '@/components/site/site-bar'
import { Tuner } from '@/components/site/tuner'

export const metadata: Metadata = { title: 'Glass tuner', description: 'Tune refraction, bevel, frost, tint and motion, then copy the props.' }

export default function Page() {
  return (
    <>
      <SiteBar />
      <main id="main" className="mx-auto max-w-6xl px-4 pt-32 sm:px-6">
        <h1 className="font-display text-[clamp(40px,5vw,64px)] font-medium tracking-[-0.03em]">Glass tuner</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-slate-2">Shape your own material. Drag the sliders, hover the glass to feel the motion, then copy the props.</p>
        <Tuner />
      </main>
      <SiteFooter />
    </>
  )
}
