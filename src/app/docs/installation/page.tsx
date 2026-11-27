import type { Metadata } from 'next'
import { CodeBlock } from '@/components/site/code-block'
import { SITE, docs } from '@/lib/docs'

export const metadata: Metadata = { title: 'Installation' }

export default function Page() {
  return (
    <article className="max-w-[72ch]">
      <h1 className="font-display text-5xl font-medium tracking-[-0.03em]">Installation</h1>
      <p className="mt-5 text-lg text-slate-2">Meniscus installs through the shadcn CLI. The source is copied into your project under <code className="font-mono text-[15px]">components/meniscus</code>, so you own it.</p>

      <h2 className="mt-10 font-display text-2xl font-medium tracking-tight">Requirements</h2>
      <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-[15px] text-slate-2">
        <li>React 19 and Tailwind CSS v4 (Next.js App Router or Vite).</li>
        <li>A project set up for shadcn (<code className="font-mono">npx shadcn@latest init</code>).</li>
      </ul>

      <h2 className="mt-10 font-display text-2xl font-medium tracking-tight">1. Add components</h2>
      <p className="mt-2 text-[15px] text-slate-2">Everything at once:</p>
      <CodeBlock className="mt-3" label="Terminal" code={`npx shadcn@latest add ${SITE}/r/meniscus.json`} />
      <p className="mt-4 text-[15px] text-slate-2">Or one at a time (each pulls in <code className="font-mono">glass-core</code>, the shared engine):</p>
      <CodeBlock className="mt-3" label="Terminal" code={docs.filter((d) => d.kind === 'component').map((d) => `npx shadcn@latest add ${SITE}/r/${d.registry}.json`).join('\n')} />

      <h2 className="mt-10 font-display text-2xl font-medium tracking-tight">2. Import the stylesheet</h2>
      <p className="mt-2 text-[15px] text-slate-2">It holds the CSS fallbacks, the solid mode for reduced transparency and the adaptive ink colours.</p>
      <CodeBlock className="mt-3" label="app/globals.css" code={`@import "tailwindcss";\n@import "../components/meniscus/styles/meniscus.css";`} />

      <h2 className="mt-10 font-display text-2xl font-medium tracking-tight">3. Give the glass something to bend</h2>
      <p className="mt-2 text-[15px] text-slate-2">Glass refracts a backdrop. Wrap a section in GlassBackdrop with a built-in scene, your own drawing or an image. Over plain page content glass still gets its rim, light and shadow, with a CSS blur behind.</p>
      <CodeBlock className="mt-3" code={`import { GlassBackdrop, GlassSurface } from '@/components/meniscus'

export function Hero() {
  return (
    <GlassBackdrop scene="sky" className="grid min-h-[70vh] place-items-center">
      <GlassSurface asChild interactive radius="pill" className="px-6 py-3">
        <button>Get started</button>
      </GlassSurface>
    </GlassBackdrop>
  )
}`} />

      <h2 className="mt-10 font-display text-2xl font-medium tracking-tight">Optional: defaults</h2>
      <CodeBlock className="mt-3" code={`<GlassProvider material="frosted" motion="gentle">
  {children}
</GlassProvider>`} />
      <p className="mt-3 text-[15px] text-slate-2"><code className="font-mono">quality="css"</code> forces the CSS look everywhere, for example in a low-power mode.</p>

      <h2 className="mt-10 font-display text-2xl font-medium tracking-tight">For AI coding tools</h2>
      <p className="mt-2 text-[15px] text-slate-2">Point your assistant at <a className="underline underline-offset-4" href="/llms.txt">/llms.txt</a>. It lists every component, its props and the rules for using glass well.</p>
    </article>
  )
}
