import { SiteBar, SiteFooter } from '@/components/site/site-bar'
import { DocsNav } from '@/components/site/docs-nav'
import { ToasterMount } from '@/components/site/toaster-mount'

export default function DocsLayout({ children }: LayoutProps<'/docs'>) {
  return (
    <>
      <SiteBar />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-28 sm:px-6 lg:grid-cols-[220px_1fr] lg:gap-14">
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:h-[calc(100dvh-7rem)] lg:overflow-y-auto"><DocsNav /></aside>
        {/* Phones and tablets: content first, contents on demand. */}
        <details className="group rounded-2xl border border-[rgb(31_42_51/0.12)] bg-white/40 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)] [&::-webkit-details-marker]:hidden">
            Contents
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="transition-transform group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
          </summary>
          <div className="px-1 pb-3"><DocsNav /></div>
        </details>
        <main id="main" className="min-w-0 pb-10">{children}</main>
      </div>
      <ToasterMount />
      <SiteFooter />
    </>
  )
}
