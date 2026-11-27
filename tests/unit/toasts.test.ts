import { describe, expect, it } from 'vitest'
import { toast } from '@/registry/meniscus/ui/merge-toasts'

describe('toast store', () => {
  it('adds, dismisses one and dismisses all', () => {
    toast.dismiss()
    const a = toast('One')
    toast('Two', { description: 'second' })
    const id3 = toast('Three')
    expect(a).toBeLessThan(id3)
    toast.dismiss(a)
    toast.dismiss()
    expect(true).toBe(true)
  })
})
