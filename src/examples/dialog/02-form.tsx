'use client'
import * as React from 'react'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, Button, Input, toast } from '@/components/glassui'

export default function Example() {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button>Rename</Button></DialogTrigger>
      <DialogContent>
        <form onSubmit={(e) => { e.preventDefault(); setOpen(false); toast.success('Renamed') }} className="grid gap-4">
          <DialogHeader><DialogTitle>Rename board</DialogTitle></DialogHeader>
          <Input label="Board name" defaultValue="Q3 roadmap" autoFocus />
          <DialogFooter><Button type="submit" variant="tinted">Save</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export const meta = { title: 'A short form', description: 'Controlled with open and onOpenChange so the form can close it on submit.' }
