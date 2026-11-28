'use client'
import { GlassInput, GlassButton, GlassCard, toast } from '@/components/meniscus'

export default function Example() {
  return (
    <GlassCard asChild className="grid w-full max-w-sm gap-3">
      <form onSubmit={(e) => { e.preventDefault(); toast.success('Invite sent') }}>
        <GlassInput label="Name" name="name" autoComplete="name" required />
        <GlassInput label="Work email" name="email" type="email" autoComplete="email" required />
        <GlassButton type="submit" variant="tinted">Send invite</GlassButton>
      </form>
    </GlassCard>
  )
}

export const meta = { title: 'In a form', description: 'Native form behaviour: required, autocomplete and Enter to submit all work.' }
