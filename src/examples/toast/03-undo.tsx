'use client'
import { Button, toast } from '@/components/glassui'

export default function Example() {
  return (
    <Button onClick={() => toast('Conversation archived', { action: { label: 'Undo', onClick: () => toast.success('Restored') } })}>
      Archive
    </Button>
  )
}

export const meta = { title: 'With an action', description: 'Toasts with an action stay until dismissed, so there is time to use it.' }
