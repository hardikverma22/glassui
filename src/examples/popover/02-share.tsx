'use client'
import { Popover, PopoverTrigger, PopoverContent, PopoverClose, Button, toast } from '@/components/glassui'

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="tinted" className="self-start">Share</Button></PopoverTrigger>
      <PopoverContent side="bottom" className="grid w-56 gap-1 !p-2">
        {['Copy link', 'Email', 'Embed'].map((a) => (
          <PopoverClose key={a} asChild>
            <button type="button" onClick={() => toast(a === 'Copy link' ? 'Link copied' : `${a} ready`)} className="rounded-xl px-3 py-2 text-left text-sm font-medium hover:bg-white/50">{a}</button>
          </PopoverClose>
        ))}
      </PopoverContent>
    </Popover>
  )
}

export const meta = { title: 'Share menu', description: 'PopoverClose around each action closes the popover after it runs.', height: 320 }
