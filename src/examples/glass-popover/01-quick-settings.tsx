'use client'
import { GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassButton, BeadSwitch } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassPopover>
      <GlassPopoverTrigger asChild><GlassButton>Notifications</GlassButton></GlassPopoverTrigger>
      <GlassPopoverContent className="grid w-64 gap-3">
        <p className="font-semibold">Notify me about</p>
        <label className="flex items-center justify-between text-sm">Mentions <BeadSwitch defaultChecked /></label>
        <label className="flex items-center justify-between text-sm">Replies <BeadSwitch defaultChecked /></label>
        <label className="flex items-center justify-between text-sm">New followers <BeadSwitch /></label>
      </GlassPopoverContent>
    </GlassPopover>
  )
}

export const meta = { title: 'Quick settings', description: 'Focus moves into the popover and returns to the trigger on Escape.' }
