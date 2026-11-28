'use client'
import { GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassPopoverClose, GlassButton, toast } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassPopover>
      <GlassPopoverTrigger asChild><GlassButton variant="tinted" className="self-start">Share</GlassButton></GlassPopoverTrigger>
      <GlassPopoverContent side="bottom" className="grid w-56 gap-1 !p-2">
        {['Copy link', 'Email', 'Embed'].map((a) => (
          <GlassPopoverClose key={a} asChild>
            <button type="button" onClick={() => toast(a === 'Copy link' ? 'Link copied' : `${a} ready`)} className="rounded-xl px-3 py-2 text-left text-sm font-medium hover:bg-white/50">{a}</button>
          </GlassPopoverClose>
        ))}
      </GlassPopoverContent>
    </GlassPopover>
  )
}

export const meta = { title: 'Share menu', description: 'GlassPopoverClose around each action closes the popover after it runs.', height: 320 }
