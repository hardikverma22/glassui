'use client'
import * as React from 'react'
import type { MaterialProp } from '../lib/glass/materials'
import type { MotionPreset } from '../lib/glass/springs'
import { useCapabilities } from '../hooks/use-glass-motion'
import type { Capabilities } from '../lib/glass/capabilities'

export type GlassQuality = 'auto' | 'high' | 'css'

type GlassContextValue = {
  material: MaterialProp
  motion: MotionPreset
  quality: GlassQuality
  caps: Capabilities
}

const GlassContext = React.createContext<GlassContextValue | null>(null)

export type GlassProviderProps = {
  children: React.ReactNode
  /** Default material for every surface inside. */
  material?: MaterialProp
  /** Default motion preset. */
  motion?: MotionPreset
  /** "css" forces the CSS fallback everywhere (useful for low-power modes or testing). */
  quality?: GlassQuality
}

/** Optional. Sets defaults for all glass inside and exposes the user's accessibility settings. */
export function GlassProvider({ children, material = 'clear', motion = 'liquid', quality = 'auto' }: GlassProviderProps) {
  const caps = useCapabilities()
  const value = React.useMemo(() => ({ material, motion, quality, caps }), [material, motion, quality, caps])
  return <GlassContext.Provider value={value}>{children}</GlassContext.Provider>
}

const FALLBACK: Omit<GlassContextValue, 'caps'> = { material: 'clear', motion: 'liquid', quality: 'auto' }

export function useGlassContext(): GlassContextValue {
  const ctx = React.useContext(GlassContext)
  const caps = useCapabilities()
  return ctx ?? { ...FALLBACK, caps }
}
