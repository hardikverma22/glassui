'use client'
import { GlassButton, toast } from '@/components/meniscus'

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <GlassButton size="sm" onClick={() => toast('Draft saved')}>Default</GlassButton>
      <GlassButton size="sm" onClick={() => toast.success('Payment received', { description: '$24.00 from Ada Kim' })}>Success</GlassButton>
      <GlassButton size="sm" onClick={() => toast.info('New version available')}>Info</GlassButton>
      <GlassButton size="sm" onClick={() => toast.warning('Storage almost full', { description: '92% of 5 GB used' })}>Warning</GlassButton>
      <GlassButton size="sm" onClick={() => toast.error('Upload failed', { description: 'The file is over 50 MB.' })}>Error</GlassButton>
    </div>
  )
}

export const meta = { title: 'Types', description: 'Each type has its own icon. Fire several: they tuck into one stack.' }
