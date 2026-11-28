'use client'
import { GlassCard, GlassCardDescription } from '@/components/meniscus'

const stats = [['Sessions', '28'], ['Streak', '7 days'], ['Best day', 'Thu']]

export default function Example() {
  return (
    <div className="grid w-full max-w-lg grid-cols-3 gap-3">
      {stats.map(([label, value]) => (
        <GlassCard key={label} radius={20} className="!p-4">
          <GlassCardDescription>{label}</GlassCardDescription>
          <p className="mt-1 font-display text-2xl font-medium">{value}</p>
        </GlassCard>
      ))}
    </div>
  )
}

export const meta = { title: 'Stat tiles', description: 'Smaller radius and padding for dense dashboards.', scene: 'dusk' }
