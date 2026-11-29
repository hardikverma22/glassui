'use client'
import * as React from 'react'
import { Backdrop, Card, Tabs, type SceneName } from '@/components/glassui'

const names: SceneName[] = ['sky', 'lake', 'rain', 'dawn', 'dusk']

export default function Example() {
  const [scene, setScene] = React.useState<SceneName>('lake')
  return (
    <Backdrop scene={scene} className="grid w-full place-items-center gap-4 rounded-3xl p-8">
      <Card className="!px-5 !py-3 text-sm font-medium">The card bends the {scene} scene behind it.</Card>
      <Tabs size="sm" aria-label="Scene" value={scene} onValueChange={(v) => setScene(v as SceneName)} options={names.map((n) => ({ value: n, label: n }))} />
    </Backdrop>
  )
}

export const meta = { title: 'Built-in scenes', description: 'Swap the scene and every glass surface over it refracts the new pixels.', scene: 'none' }
