'use client'
import * as React from 'react'
import { GlassBackdrop } from '@/registry/meniscus/ui/glass-backdrop'
import { GlassSurface } from '@/registry/meniscus/ui/glass-surface'

export default function Lab() {
  return (
    <main className="grid gap-6 p-6">
      <GlassBackdrop scene="sky" className="grid h-[70vh] place-items-center rounded-[36px] overflow-hidden">
        <div className="flex items-center gap-6">
          <GlassSurface asChild interactive radius="pill" className="px-8 py-4 text-lg font-medium">
            <button>Start focus</button>
          </GlassSurface>
          <GlassSurface interactive radius={999} className="size-40" />
          <GlassSurface interactive material="frosted" radius={28} className="w-72 p-6">
            <p className="font-display text-5xl">25:00</p>
            <p className="text-slate-2">Session 1 of 4</p>
          </GlassSurface>
        </div>
      </GlassBackdrop>
      <GlassBackdrop scene="stage" className="grid h-[50vh] place-items-center rounded-[36px] overflow-hidden">
        <div className="flex items-center gap-6">
          <GlassSurface interactive radius="pill" className="h-16 w-64" />
          <GlassSurface interactive radius={999} className="size-32" />
          <GlassSurface interactive material="tinted" radius="pill" className="px-8 py-4 text-white font-medium">Save</GlassSurface>
        </div>
      </GlassBackdrop>
      <GlassBackdrop scene="stage" id="big" className="grid h-[480px] place-items-center rounded-[36px] overflow-hidden">
        <GlassSurface interactive radius="pill" className="h-40 w-[520px]" />
      </GlassBackdrop>
      <div className="flex gap-6 p-10">
        <GlassSurface interactive radius="pill" className="px-8 py-4">Over plain page</GlassSurface>
      </div>
    </main>
  )
}
