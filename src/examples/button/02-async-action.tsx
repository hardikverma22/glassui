'use client'
import { Button, toast } from '@/components/glassui'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="dark" pendingLabel="Deploying" successLabel="Deployed" onAction={() => wait(1600)}>
        Deploy
      </Button>
      <Button
        pendingLabel="Sending"
        onAction={async () => { await wait(1200); throw new Error('Network down') }}
        onActionError={() => toast.error('Could not send', { description: 'Check your connection and try again.' })}
      >
        Send (fails)
      </Button>
    </div>
  )
}

export const meta = { title: 'Async action', description: 'Return a promise from onAction: the label morphs to pending and done, and the width flows to fit. If it rejects, the button goes back to idle and onActionError runs.' }
