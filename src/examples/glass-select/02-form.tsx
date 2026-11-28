'use client'
import { GlassSelect, GlassButton, GlassCard, toast } from '@/components/meniscus'

const roles = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
  { value: 'owner', label: 'Owner (only one)', disabled: true },
]

export default function Example() {
  return (
    <GlassCard asChild className="grid w-full max-w-xs gap-4">
      <form onSubmit={(e) => { e.preventDefault(); toast.success(`Invited as ${new FormData(e.currentTarget).get('role')}`) }}>
        <GlassSelect className="w-full" label="Role" name="role" defaultValue="editor" options={roles} />
        <GlassButton type="submit" variant="tinted">Send invite</GlassButton>
      </form>
    </GlassCard>
  )
}

export const meta = { title: 'In a form', description: 'With a name, a hidden native select submits the value with the rest of the form.', height: 420 }
