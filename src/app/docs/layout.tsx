import { SiteBar, SiteFooter } from '@/components/site/site-bar'
import { DocsNav } from '@/components/site/docs-nav'
import { ToasterMount } from '@/components/site/toaster-mount'

export default function DocsLayout({ children }: LayoutProps<'/docs'>) {
  return (
    <>
      <SiteBar />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-28 sm:px-6 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-[calc(100dvh-7rem)] lg:overflow-y-auto"><DocsNav /></aside>
        <main id="main" className="min-w-0 pb-10">{children}</main>
      </div>
      <ToasterMount />
      <SiteFooter />
    </>
  )
}
