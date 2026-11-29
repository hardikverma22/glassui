'use client'
import { Card, CardDescription } from '@/components/glassui'

const stats = [['Sessions', '28'], ['Streak', '7 days'], ['Best day', 'Thu']]

export default function Example() {
  return (
    <div className="grid w-full max-w-lg grid-cols-3 gap-3">
      {stats.map(([label, value]) => (
        <Card key={label} radius={20} className="!p-4">
          <CardDescription>{label}</CardDescription>
          <p className="mt-1 font-display text-2xl font-medium">{value}</p>
        </Card>
      ))}
    </div>
  )
}

export const meta = { title: 'Stat tiles', description: 'Smaller radius and padding for dense dashboards.', scene: 'dusk' }
