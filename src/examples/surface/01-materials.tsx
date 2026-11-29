'use client'
import { Surface } from '@/components/glassui'

const materials = ['clear', 'frosted', 'tinted', 'dark'] as const

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {materials.map((m) => (
        <Surface key={m} material={m} adaptive={m === 'clear' || m === 'frosted'} radius="pill" className={`px-5 py-3 text-sm font-semibold ${m === 'tinted' || m === 'dark' ? 'text-white' : 'text-[var(--glass-ink)]'}`}>
          {m}
        </Surface>
      ))}
    </div>
  )
}

export const meta = { title: 'Materials', description: 'Four built-in materials. adaptive picks dark or light ink from what is behind.', scene: 'lake' }
