import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { docs, docBySlug, SITE } from '@/lib/docs'
import { DemoStage } from '@/components/site/demos'
import { CodeBlock } from '@/components/site/code-block'

export function generateStaticParams() {
  return docs.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: PageProps<'/docs/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const d = docBySlug(slug)
  return d ? { title: d.name, description: d.summary } : {}
}

export default async function Page({ params }: PageProps<'/docs/[slug]'>) {
  const { slug } = await params
  const d = docBySlug(slug)
  if (!d) notFound()
  const i = docs.indexOf(d)
  const prev = docs[i - 1]
  const next = docs[i + 1]
  return (
    <article>
      <p className="text-sm text-slate-2">{d.kind === 'foundation' ? 'Foundation' : 'Component'} · built on {d.builtOn}</p>
      <h1 className="mt-1 font-display text-5xl font-medium tracking-[-0.03em]">{d.name}</h1>
      <p className="mt-4 max-w-[64ch] text-lg text-slate-2">{d.problem}</p>

      <DemoStage slug={d.slug} className="mt-8 min-h-80" />

      <h2 className="mt-12 font-display text-2xl font-medium tracking-tight">Install</h2>
      <CodeBlock className="mt-3" label="Terminal" code={`npx shadcn@latest add ${SITE}/r/${d.registry}.json`} />
      {d.registry !== 'glass-core' && <p className="mt-2 text-sm text-slate-2">This also installs <Link href="/docs/installation" className="underline underline-offset-4">glass-core</Link>, the shared engine, if you do not have it yet.</p>}

      <h2 className="mt-12 font-display text-2xl font-medium tracking-tight">Usage</h2>
      <CodeBlock className="mt-3" code={d.usage} />

      <h2 className="mt-12 font-display text-2xl font-medium tracking-tight">Props</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-[rgb(31_42_51/0.12)]">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-white/40 text-slate-2"><tr><th scope="col" className="px-4 py-2.5 font-medium">Prop</th><th scope="col" className="px-4 py-2.5 font-medium">Type</th><th scope="col" className="px-4 py-2.5 font-medium">Default</th><th scope="col" className="px-4 py-2.5 font-medium">Description</th></tr></thead>
          <tbody>
            {d.props.map((p) => (
              <tr key={p.name} className="border-t border-[rgb(31_42_51/0.08)] align-top">
                <td className="px-4 py-3 font-mono text-[13px] font-medium">{p.name}</td>
                <td className="px-4 py-3 font-mono text-[12.5px] text-slate-2">{p.type}</td>
                <td className="px-4 py-3 font-mono text-[12.5px] text-slate-2">{p.default ?? '–'}</td>
                <td className="px-4 py-3 text-slate-2">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 font-display text-2xl font-medium tracking-tight">Accessibility</h2>
      <ul className="mt-3 grid max-w-[68ch] list-disc gap-1.5 pl-5 text-[15px] text-slate-2">{d.a11y.map((a) => <li key={a}>{a}</li>)}</ul>
      {d.keyboard && (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-[rgb(31_42_51/0.12)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/40 text-slate-2"><tr><th scope="col" className="px-4 py-2.5 font-medium">Keys</th><th scope="col" className="px-4 py-2.5 font-medium">Action</th></tr></thead>
            <tbody>{d.keyboard.map((k) => <tr key={k.keys} className="border-t border-[rgb(31_42_51/0.08)]"><td className="px-4 py-2.5 font-mono text-[13px]">{k.keys}</td><td className="px-4 py-2.5 text-slate-2">{k.action}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      <h2 className="mt-12 font-display text-2xl font-medium tracking-tight">Without WebGL</h2>
      <p className="mt-3 max-w-[68ch] text-[15px] text-slate-2">{d.fallback}</p>

      <nav aria-label="Pagination" className="mt-16 flex justify-between gap-4 border-t border-[rgb(31_42_51/0.12)] pt-6 text-sm">
        {prev ? <Link href={`/docs/${prev.slug}`} className="inline-block py-2 font-medium hover:underline">← {prev.name}</Link> : <span />}
        {next ? <Link href={`/docs/${next.slug}`} className="inline-block py-2 font-medium hover:underline">{next.name} →</Link> : <span />}
      </nav>
    </article>
  )
}
