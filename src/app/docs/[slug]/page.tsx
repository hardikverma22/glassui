import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { docs, docBySlug, SITE, type DocEntry } from '@/lib/docs'
import { guidance } from '@/lib/guidance'
import { CodeBlock } from '@/components/site/code-block'
import { DocPreview, OnThisPage, CopyPage, ExampleFrame } from '@/components/site/doc-parts'
import { examples } from '@/examples/index.generated'

const REPO = 'https://github.com/hardikverma22/glassui/blob/main/src/registry/glassui/ui'

export function generateStaticParams() {
  return docs.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: PageProps<'/docs/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const d = docBySlug(slug)
  return d ? { title: d.name, description: d.summary } : {}
}

const sections = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'when-to-use', label: 'When to use it' },
  { id: 'api', label: 'API reference' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'fallback', label: 'Without WebGL' },
]

// Reading the route params happens inside Suspense, so navigations into docs stay instant.
export default function Page({ params }: PageProps<'/docs/[slug]'>) {
  return (
    <Suspense fallback={<div className="h-[60vh]" aria-busy="true" />}>
      <Doc params={params} />
    </Suspense>
  )
}

function markdownOf(d: DocEntry) {
  return [
    `# ${d.name}`, '', d.summary, '', d.problem, '',
    '## Installation', '', '```bash', `npx shadcn@latest add ${SITE}/r/${d.registry}.json`, '```', '',
    '## Usage', '', '```tsx', d.usage, '```', '',
    '## Props', '', ...d.props.map((p) => `- \`${p.name}\` (${p.type}${p.default ? `, default ${p.default}` : ''}): ${p.description}`), '',
    '## Accessibility', '', ...d.a11y.map((a) => `- ${a}`), ...(d.keyboard ?? []).map((k) => `- ${k.keys}: ${k.action}`), '',
    '## Without WebGL', '', d.fallback,
  ].join('\n')
}

function Arrow({ href, label, dir }: { href?: string; label?: string; dir: 'prev' | 'next' }) {
  const cls = 'grid size-9 place-items-center rounded-full border border-[rgb(31_42_51/0.14)] bg-white/50 text-slate-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]'
  const icon = <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d={dir === 'prev' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} /></svg>
  if (!href) return <span className={`${cls} opacity-40`} aria-hidden="true">{icon}</span>
  return <Link href={href} className={`${cls} hover:bg-white hover:text-slate`} aria-label={`${dir === 'prev' ? 'Previous' : 'Next'}: ${label}`}>{icon}</Link>
}

async function Doc({ params }: { params: PageProps<'/docs/[slug]'>['params'] }) {
  const { slug } = await params
  const d = docBySlug(slug)
  if (!d) notFound()
  const i = docs.indexOf(d)
  const prev = docs[i - 1]
  const next = docs[i + 1]
  const g = guidance[d.slug]
  const ex = examples[d.slug] ?? []
  const file = d.kind === 'foundation' && d.slug === 'glass-surface' ? 'glass-surface.tsx' : `${d.registry === 'glass-core' ? d.slug : d.registry}.tsx`
  const h2 = 'scroll-mt-24 font-display text-2xl font-medium tracking-tight'
  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_190px]">
      <article id="top" className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-slate-2">{d.kind === 'foundation' ? 'Foundations' : 'Components'}</p>
          <div className="flex gap-2"><Arrow dir="prev" href={prev && `/docs/${prev.slug}`} label={prev?.name} /><Arrow dir="next" href={next && `/docs/${next.slug}`} label={next?.name} /></div>
        </div>
        <h1 className="mt-3 font-display text-[clamp(36px,5vw,52px)] font-medium leading-[1.05] tracking-[-0.03em]">{d.name}</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-slate-2">{d.summary}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <CopyPage markdown={markdownOf(d)} />
          <a href={`${REPO}/${file}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[rgb(31_42_51/0.14)] bg-white/50 px-3.5 py-1.5 text-[13px] font-medium hover:bg-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]">
            Source <span aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span>
          </a>
          <span className="ml-1 text-[13px] text-slate-2">Built on {d.builtOn}</span>
        </div>

        <div className="mt-8"><DocPreview slug={d.slug} code={d.usage} file={file} /></div>
        <p className="mt-5 max-w-[68ch] text-[15px] leading-relaxed text-slate-2">{d.problem}</p>

        <h2 id="installation" className={`${h2} mt-14`}>Installation</h2>
        <CodeBlock className="mt-4" label="Terminal" code={`npx shadcn@latest add ${SITE}/r/${d.registry}.json`} />
        {d.registry !== 'glass-core' && <p className="mt-2 text-sm text-slate-2">This also installs <Link href="/docs/installation" className="underline underline-offset-4">glass-core</Link>, the shared engine, if you do not have it yet.</p>}

        <h2 id="usage" className={`${h2} mt-14`}>Usage</h2>
        <CodeBlock className="mt-4" label="app.tsx" code={d.usage} />

        {ex.length > 0 && (
          <>
            <h2 id="examples" className={`${h2} mt-14`}>Examples</h2>
            {/* Tight inside an example (title, note, stage), generous between examples. */}
            <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-14">
              {ex.map((e) => (
                <section key={e.id} aria-labelledby={`ex-${e.id}`} className="min-w-0">
                  <h3 id={`ex-${e.id}`} className="font-display text-lg font-medium tracking-tight">{e.meta.title}</h3>
                  {e.meta.description && <p className="mt-1 max-w-[68ch] text-[15px] leading-relaxed text-slate-2">{e.meta.description}</p>}
                  <div className="mt-4">
                  <ExampleFrame file={e.file} code={e.code} scene={e.meta.scene} height={e.meta.height}><e.Component /></ExampleFrame>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}

        {g && (
          <>
            <h2 id="when-to-use" className={`${h2} mt-14`}>When to use it</h2>
            <div className="mt-4 grid overflow-hidden rounded-[20px] border border-[rgb(31_42_51/0.1)] bg-white/40 sm:grid-cols-2">
              <div className="p-5">
                <p className="text-sm font-semibold">Use it for</p>
                <ul className="mt-3 grid gap-2.5 text-[15px] text-slate-2">{g.use.map((u) => <li key={u} className="flex gap-2.5"><span aria-hidden="true" className="mt-0.5 text-[var(--glass-accent)]">✓</span>{u}</li>)}</ul>
              </div>
              <div className="border-t border-[rgb(31_42_51/0.1)] p-5 sm:border-l sm:border-t-0">
                <p className="text-sm font-semibold">Not for</p>
                <ul className="mt-3 grid gap-2.5 text-[15px] text-slate-2">{g.avoid.map((u) => <li key={u} className="flex gap-2.5"><span aria-hidden="true" className="mt-0.5">–</span>{u}</li>)}</ul>
              </div>
            </div>
          </>
        )}

        <h2 id="api" className={`${h2} mt-14`}>API reference</h2>
        <div className="mt-4 overflow-x-auto rounded-[20px] border border-[rgb(31_42_51/0.1)] bg-white/40">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="text-slate-2"><tr className="border-b border-[rgb(31_42_51/0.08)]"><th scope="col" className="px-4 py-3 font-medium">Prop</th><th scope="col" className="px-4 py-3 font-medium">Type</th><th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Default</th></tr></thead>
            <tbody>
              {d.props.map((p) => (
                <tr key={p.name} className="border-t border-[rgb(31_42_51/0.06)] align-top">
                  <td className="px-4 py-3.5"><code className="font-mono text-[13px] font-semibold">{p.name}</code><p className="mt-1 max-w-[46ch] text-[13.5px] leading-relaxed text-slate-2">{p.description}</p></td>
                  <td className="px-4 py-3.5"><code className="rounded-md bg-[rgb(31_42_51/0.05)] px-1.5 py-0.5 font-mono text-[12.5px] text-slate-2">{p.type}</code></td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[12.5px] text-slate-2">{p.default ?? '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="accessibility" className={`${h2} mt-14`}>Accessibility</h2>
        <ul className="mt-4 grid max-w-[68ch] gap-2 text-[15px] text-slate-2">{d.a11y.map((a) => <li key={a} className="flex gap-2.5"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--glass-accent)]" />{a}</li>)}</ul>
        {d.keyboard && (
          <div className="mt-5 overflow-hidden rounded-[20px] border border-[rgb(31_42_51/0.1)] bg-white/40">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-2"><tr><th scope="col" className="px-4 py-3 font-medium">Keys</th><th scope="col" className="px-4 py-3 font-medium">Action</th></tr></thead>
              <tbody>{d.keyboard.map((k) => <tr key={k.keys} className="border-t border-[rgb(31_42_51/0.06)]"><td className="px-4 py-3"><kbd className="rounded-md border border-[rgb(31_42_51/0.15)] bg-white px-1.5 py-0.5 font-mono text-[12px] shadow-[0_1px_0_rgb(31_42_51/0.12)]">{k.keys}</kbd></td><td className="px-4 py-3 text-slate-2">{k.action}</td></tr>)}</tbody>
            </table>
          </div>
        )}

        <h2 id="fallback" className={`${h2} mt-14`}>Without WebGL</h2>
        <p className="mt-4 max-w-[68ch] text-[15px] text-slate-2">{d.fallback}</p>

        <nav aria-label="Pagination" className="mt-16 grid gap-3 sm:grid-cols-2">
          {prev ? <Link href={`/docs/${prev.slug}`} className="rounded-[18px] border border-[rgb(31_42_51/0.12)] bg-white/40 px-5 py-4 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]"><span className="text-xs text-slate-2">Previous</span><span className="mt-0.5 block font-medium">← {prev.name}</span></Link> : <span />}
          {next && <Link href={`/docs/${next.slug}`} className="rounded-[18px] border border-[rgb(31_42_51/0.12)] bg-white/40 px-5 py-4 text-right hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]"><span className="text-xs text-slate-2">Next</span><span className="mt-0.5 block font-medium">{next.name} →</span></Link>}
        </nav>
      </article>
      <aside className="hidden xl:block"><div className="sticky top-24"><OnThisPage items={sections.filter((s) => (s.id !== 'when-to-use' || g) && (s.id !== 'examples' || ex.length > 0))} /></div></aside>
    </div>
  )
}
