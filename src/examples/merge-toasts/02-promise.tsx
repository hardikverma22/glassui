'use client'
import { GlassButton, toast } from '@/components/meniscus'

const publish = () => new Promise<{ url: string }>((resolve) => setTimeout(() => resolve({ url: 'meniscus.dev/p/42' }), 1800))

export default function Example() {
  return (
    <GlassButton
      variant="tinted"
      onClick={() => toast.promise(publish(), {
        loading: 'Publishing…',
        success: (r) => `Live at ${r.url}`,
        error: 'Could not publish',
      })}
    >
      Publish post
    </GlassButton>
  )
}

export const meta = { title: 'Promise', description: 'toast.promise shows a loading toast that turns into success or error, in place.' }
