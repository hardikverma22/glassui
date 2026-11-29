'use client'
import { Button, toast } from '@/components/glassui'

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button size="sm" onClick={() => toast('Draft saved')}>Default</Button>
      <Button size="sm" onClick={() => toast.success('Payment received', { description: '$24.00 from Ada Kim' })}>Success</Button>
      <Button size="sm" onClick={() => toast.info('New version available')}>Info</Button>
      <Button size="sm" onClick={() => toast.warning('Storage almost full', { description: '92% of 5 GB used' })}>Warning</Button>
      <Button size="sm" onClick={() => toast.error('Upload failed', { description: 'The file is over 50 MB.' })}>Error</Button>
    </div>
  )
}

export const meta = { title: 'Types', description: 'Each type has its own icon. Fire several: they tuck into one stack.' }
