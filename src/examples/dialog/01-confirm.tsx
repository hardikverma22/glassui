'use client'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, Button, toast } from '@/components/glassui'

export default function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="tinted" tint="#b4432c">Delete project</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “Launch site”?</DialogTitle>
          <DialogDescription>Its 24 tasks and files are removed for everyone. This cannot be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button>Cancel</Button></DialogClose>
          <DialogClose asChild><Button variant="tinted" tint="#b4432c" onClick={() => toast('Project deleted')}>Delete</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export const meta = { title: 'Confirm a destructive action', description: 'Name the thing and the consequence; the safe choice comes first.' }
