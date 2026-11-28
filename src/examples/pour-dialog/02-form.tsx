'use client'
import * as React from 'react'
import { PourDialog, PourDialogTrigger, PourDialogContent, PourDialogHeader, PourDialogTitle, PourDialogFooter, GlassButton, GlassInput, toast } from '@/components/meniscus'

export default function Example() {
  const [open, setOpen] = React.useState(false)
  return (
    <PourDialog open={open} onOpenChange={setOpen}>
      <PourDialogTrigger asChild><GlassButton>Rename</GlassButton></PourDialogTrigger>
      <PourDialogContent>
        <form onSubmit={(e) => { e.preventDefault(); setOpen(false); toast.success('Renamed') }} className="grid gap-4">
          <PourDialogHeader><PourDialogTitle>Rename board</PourDialogTitle></PourDialogHeader>
          <GlassInput label="Board name" defaultValue="Q3 roadmap" autoFocus />
          <PourDialogFooter><GlassButton type="submit" variant="tinted">Save</GlassButton></PourDialogFooter>
        </form>
      </PourDialogContent>
    </PourDialog>
  )
}

export const meta = { title: 'A short form', description: 'Controlled with open and onOpenChange so the form can close it on submit.' }
