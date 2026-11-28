'use client'
import { GlassBar, GlassBarLink, GlassButton } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassBar position="static" aria-label="Example" className="w-full max-w-xl justify-between">
      <div className="flex gap-1">
        <GlassBarLink href="#" active>Overview</GlassBarLink>
        <GlassBarLink href="#">Projects</GlassBarLink>
        <GlassBarLink href="#">Team</GlassBarLink>
      </div>
      <GlassButton size="sm" variant="dark">Sign in</GlassButton>
    </GlassBar>
  )
}

export const meta = { title: 'In the flow, with an action', description: 'position="static" places the bar in the layout instead of fixed to the viewport.', scene: 'lake' }
