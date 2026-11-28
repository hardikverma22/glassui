'use client'
import { GlassSelect, GlassButton, toast } from '@/components/glassui'

const roles = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
  { value: 'owner', label: 'Owner (only one)', disabled: true },
]

export default function Example() {
  return (
    <form className="grid w-full max-w-xs gap-4 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-6" onSubmit={(e) => { e.preventDefault(); toast.success(`Invited as ${new FormData(e.currentTarget).get('role')}`) }}>
      <GlassSelect className="w-full" label="Role" name="role" defaultValue="editor" options={roles} />
      <GlassButton type="submit" variant="tinted">Send invite</GlassButton>
    </form>
  )
}

export const meta = { title: 'In a form', description: 'With a name, a hidden native select submits the value with the rest of the form.', height: 420 }
