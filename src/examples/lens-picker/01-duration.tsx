'use client'
import { LensPicker } from '@/components/meniscus'

export default function Example() {
  return <LensPicker aria-label="Session length" values={[15, 20, 25, 30, 45, 60, 90]} defaultValue={25} format={(v) => `${v} min`} width={140} />
}

export const meta = { title: 'Duration', description: 'format turns values into labels; the label is also what screen readers hear.' }
