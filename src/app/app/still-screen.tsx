'use client'
import * as React from 'react'
import Link from 'next/link'
import { GlassBackdrop, GlassSurface, Toaster, type SceneName } from '@/registry/meniscus'
import { StillApp } from '@/components/still/still-app'

export function StillScreen() {
  const [scene, setScene] = React.useState<SceneName>('sky')
  React.useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem('still:v1') ?? '{}').scene; if (s) setScene(s) } catch {}
  }, [])
  return (
    <GlassBackdrop scene={scene} className="min-h-dvh">
      <main id="main" className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center gap-4 px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between">
          <GlassSurface asChild interactive radius="pill" className="px-4 py-2 text-sm font-medium">
            <Link href="/">← Meniscus</Link>
          </GlassSurface>
        </div>
        <h1 className="sr-only">Still, a focus timer</h1>
        <StillApp scene={scene} onSceneChange={setScene} />
      </main>
      <Toaster />
    </GlassBackdrop>
  )
}
