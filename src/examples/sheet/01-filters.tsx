'use client'
import * as React from 'react'
import { Button, Sheet, SheetClose, SheetContent, SheetTrigger, Switch, Tabs } from '@/components/glassui'

export default function Example() {
  return (
    <Sheet>
      <SheetTrigger asChild><Button>Filters</Button></SheetTrigger>
      <SheetContent title="Filters" detents={[0.42]} description="One short detent: just enough room for the controls.">
        <div className="grid gap-5">
          <Tabs aria-label="Sort" fill defaultValue="near" options={[{ value: 'near', label: 'Nearest' }, { value: 'rated', label: 'Top rated' }, { value: 'new', label: 'Newest' }]} />
          <label className="flex items-center justify-between text-[15px] font-medium">Open now <Switch defaultChecked /></label>
          <label className="flex items-center justify-between text-[15px] font-medium">Outdoor seating <Switch /></label>
          <SheetClose asChild><Button variant="dark" className="w-full">Show 24 places</Button></SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export const meta = { title: 'A single short detent', description: 'detents={[0.42]}: a fraction of the screen. With one detent the sheet only rubber-bands upward; a flick down dismisses it.' }
