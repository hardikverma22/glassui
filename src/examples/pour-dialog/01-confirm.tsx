'use client'
import { PourDialog, PourDialogTrigger, PourDialogContent, PourDialogHeader, PourDialogTitle, PourDialogDescription, PourDialogFooter, PourDialogClose, GlassButton, toast } from '@/components/meniscus'

export default function Example() {
  return (
    <PourDialog>
      <PourDialogTrigger asChild><GlassButton variant="tinted" tint="#b4432c">Delete project</GlassButton></PourDialogTrigger>
      <PourDialogContent>
        <PourDialogHeader>
          <PourDialogTitle>Delete “Launch site”?</PourDialogTitle>
          <PourDialogDescription>Its 24 tasks and files are removed for everyone. This cannot be undone.</PourDialogDescription>
        </PourDialogHeader>
        <PourDialogFooter>
          <PourDialogClose asChild><GlassButton>Cancel</GlassButton></PourDialogClose>
          <PourDialogClose asChild><GlassButton variant="tinted" tint="#b4432c" onClick={() => toast('Project deleted')}>Delete</GlassButton></PourDialogClose>
        </PourDialogFooter>
      </PourDialogContent>
    </PourDialog>
  )
}

export const meta = { title: 'Confirm a destructive action', description: 'Name the thing and the consequence; the safe choice comes first.' }
