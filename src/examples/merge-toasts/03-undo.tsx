'use client'
import { GlassButton, toast } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassButton onClick={() => toast('Conversation archived', { action: { label: 'Undo', onClick: () => toast.success('Restored') } })}>
      Archive
    </GlassButton>
  )
}

export const meta = { title: 'With an action', description: 'Toasts with an action stay until dismissed, so there is time to use it.' }
