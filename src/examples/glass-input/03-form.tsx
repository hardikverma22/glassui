'use client'
import { GlassInput, GlassButton, toast } from '@/components/glassui'

export default function Example() {
  return (
    <form className="grid w-full max-w-sm gap-3 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-6" onSubmit={(e) => { e.preventDefault(); toast.success('Invite sent') }}>
      <GlassInput label="Name" name="name" autoComplete="name" required />
      <GlassInput label="Work email" name="email" type="email" autoComplete="email" required />
      <GlassButton type="submit" variant="tinted">Send invite</GlassButton>
    </form>
  )
}

export const meta = { title: 'In a form', description: 'Native form behaviour: required, autocomplete and Enter to submit all work.' }
