import type { Metadata } from 'next'
import Link from 'next/link'
import { docs } from '@/lib/docs'

export const metadata: Metadata = { title: 'Introduction' }

export default function Page() {
  return (
    <article className="max-w-[72ch]">
      <h1 className="font-display text-5xl font-medium tracking-[-0.03em]">Introduction</h1>
      <p className="mt-5 text-lg text-slate-2">Glass UI is a set of liquid glass components for React and Tailwind. Every piece is an ordinary accessible control from Radix or cmdk with a glass layer drawn on top by one shared WebGL2 renderer.</p>
      <h2 className="mt-12 font-display text-2xl font-medium tracking-tight">How the glass works</h2>
      <ul className="mt-4 grid gap-3 text-[15px] leading-relaxed text-slate-2">
        <li><b className="font-semibold text-slate">Real refraction.</b> Each surface is a shape (a rounded box, optionally melted with a second box) with a curved bevel. The shader pulls the backdrop toward the centre at the rim and magnifies the middle slightly, like a thick lens.</li>
        <li><b className="font-semibold text-slate">A backdrop to bend.</b> Glass bends a <Link className="underline underline-offset-4" href="/docs/glass-backdrop">GlassBackdrop</Link>: a built-in scene, your own canvas drawing or an image. Glass can also bend other glass (provideBackdrop). Over plain page content, the shader draws the rim, light and shadow and CSS blurs what is behind.</li>
        <li><b className="font-semibold text-slate">Springs, not timelines.</b> Motion comes from damped springs that keep their velocity when interrupted. Hover swells width and height on different springs so the glass wobbles like a drop.</li>
        <li><b className="font-semibold text-slate">One loop.</b> A single requestAnimationFrame loop steps every spring and redraws only the surfaces that changed. At rest it stops.</li>
      </ul>
      <h2 className="mt-12 font-display text-2xl font-medium tracking-tight">What is in the kit</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {docs.map((d) => (
          <li key={d.slug}><Link href={`/docs/${d.slug}`} className="block rounded-2xl border border-[rgb(31_42_51/0.12)] px-4 py-3 hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]"><span className="font-medium">{d.name}</span><span className="mt-0.5 block text-sm text-slate-2">{d.summary}</span></Link></li>
        ))}
      </ul>
      <p className="mt-10"><Link href="/docs/installation" className="font-medium underline underline-offset-4">Install Glass UI</Link></p>
    </article>
  )
}
