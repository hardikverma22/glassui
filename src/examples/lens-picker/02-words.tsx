'use client'
import { LensPicker } from '@/components/meniscus'

export default function Example() {
  return <LensPicker aria-label="Repeat on" values={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']} defaultValue="Friday" width={170} rows={3} />
}

export const meta = { title: 'Text values, three rows', description: 'Any strings work; rows sets how many are visible.' }
