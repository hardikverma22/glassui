'use client'
import { GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassButton, BeadSwitch } from '@/components/glassui'

const rows = [['Mentions', true], ['Replies', true], ['New followers', false]] as const

export default function Example() {
  return (
    <GlassPopover>
      <GlassPopoverTrigger asChild><GlassButton className="self-start">Notifications</GlassButton></GlassPopoverTrigger>
      <GlassPopoverContent className="w-72 !p-0">
        <div className="px-5 pb-2 pt-4">
          <p className="font-semibold">Notify me about</p>
          <p className="mt-0.5 text-[13px] text-[var(--glass-ink-muted)]">Changes apply right away.</p>
        </div>
        <div className="divide-y divide-[rgb(31_42_51/0.08)] px-5 pb-2">
          {rows.map(([label, on]) => (
            <label key={label} className="flex items-center justify-between gap-4 py-3 text-sm font-medium">
              {label} <BeadSwitch defaultChecked={on} />
            </label>
          ))}
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  )
}

export const meta = { title: 'Quick settings', description: 'Focus moves into the popover and returns to the trigger on Escape.', height: 440 }
