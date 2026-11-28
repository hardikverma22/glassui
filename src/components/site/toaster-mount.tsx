'use client'
import * as React from 'react'
import { Toaster, type ToasterPosition, type ToasterProps } from '@/registry/meniscus'

// The docs demo changes where the site's one Toaster lives.
type Opts = { position: ToasterPosition; tone: NonNullable<ToasterProps['tone']>; expand: boolean }
let opts: Opts = { position: 'bottom-right', tone: 'light', expand: false }
const subs = new Set<() => void>()
export function setToasterOptions(p: Partial<Opts>) { opts = { ...opts, ...p }; subs.forEach((f) => f()) }
export function useToasterOptions() {
  return React.useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => opts, () => opts)
}

export function ToasterMount() {
  const o = useToasterOptions()
  return <Toaster position={o.position} tone={o.tone} expand={o.expand} offset={o.position.startsWith('top') ? 88 : 20} />
}
