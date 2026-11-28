'use client'
import { LensPicker } from '@/components/meniscus'

export default function Example() {
  return <LensPicker aria-label="Temperature" values={Array.from({ length: 15 }, (_, i) => 16 + i)} defaultValue={21} format={(v) => `${v}°`} plate="#1f2a33" ink="#f2f5f7" width={110} />
}

export const meta = { title: 'Dark plate', description: 'plate and ink recolour the drum for dark surfaces.', scene: 'dusk' }
