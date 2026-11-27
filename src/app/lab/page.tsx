'use client'
import * as React from 'react'
import {
  GlassBackdrop, GlassSurface, LiquidSlider, DropletSegmented, BeadSwitch, Toaster, toast, LensPicker,
  LiquidProgress, LiquidRing, CommandPalette, GlassCard, GlassCardTitle, GlassCardDescription,
  PourDialog, PourDialogTrigger, PourDialogContent, PourDialogHeader, PourDialogTitle, PourDialogDescription, PourDialogFooter, PourDialogClose,
} from '@/registry/meniscus'

const mins = Array.from({ length: 60 }, (_, i) => i + 1)

export default function Lab() {
  const [vol, setVol] = React.useState([62])
  const [seg, setSeg] = React.useState('focus')
  const [on, setOn] = React.useState(true)
  const [m, setM] = React.useState<string | number>(25)
  const [p, setP] = React.useState(40)
  const [open, setOpen] = React.useState(false)
  return (
    <main className="grid gap-6 p-6">
      <GlassBackdrop scene="sky" id="a" className="grid min-h-[86vh] place-items-center overflow-hidden rounded-[36px] p-10">
        <div className="grid w-full max-w-4xl grid-cols-2 gap-6">
          <GlassCard className="grid gap-5">
            <GlassCardTitle>Sound mix</GlassCardTitle>
            <LiquidSlider aria-label="Rain volume" value={vol} onValueChange={setVol} showValue />
            <DropletSegmented aria-label="Session" value={seg} onValueChange={setSeg} options={[{ value: 'focus', label: 'Focus' }, { value: 'short', label: 'Short break' }, { value: 'long', label: 'Long break' }]} />
            <label className="flex items-center justify-between text-sm">Auto-start breaks <BeadSwitch checked={on} onCheckedChange={setOn} /></label>
            <LiquidProgress value={p} aria-label="Upload" />
            <div className="flex gap-2">
              <button className="rounded-full bg-slate px-4 py-2 text-sm text-white" onClick={() => setP((v) => (v + 27) % 110)}>Bump</button>
              <button className="rounded-full bg-white/60 px-4 py-2 text-sm" onClick={() => toast(`Session ${Math.ceil(Math.random() * 4)} complete`, { description: 'Take five minutes.' })}>Toast</button>
              <button className="rounded-full bg-white/60 px-4 py-2 text-sm" onClick={() => setOpen(true)}>⌘K</button>
              <PourDialog>
                <PourDialogTrigger className="rounded-full bg-white/60 px-4 py-2 text-sm">Settings</PourDialogTrigger>
                <PourDialogContent>
                  <PourDialogHeader><PourDialogTitle>Settings</PourDialogTitle><PourDialogDescription>Tune your focus sessions.</PourDialogDescription></PourDialogHeader>
                  <LiquidSlider aria-label="Session length" defaultValue={[25]} max={60} />
                  <PourDialogFooter><PourDialogClose className="rounded-full bg-slate px-4 py-2 text-sm text-white">Done</PourDialogClose></PourDialogFooter>
                </PourDialogContent>
              </PourDialog>
            </div>
          </GlassCard>
          <div className="flex items-center gap-6">
            <LensPicker aria-label="Minutes" values={mins} value={m} onValueChange={setM} format={(v) => String(v).padStart(2, '0')} />
            <LiquidRing value={p} aria-label="Session progress" size={200}><p className="font-display text-4xl">{m}:00</p><p className="text-sm text-slate-2">Focus</p></LiquidRing>
          </div>
        </div>
      </GlassBackdrop>
      <GlassBackdrop scene="stage" id="big" className="grid h-[480px] place-items-center overflow-hidden rounded-[36px]">
        <GlassSurface interactive radius="pill" className="h-40 w-[520px]" />
      </GlassBackdrop>
      <CommandPalette open={open} onOpenChange={setOpen} groups={[{ heading: 'Session', items: [{ id: 'start', label: 'Start focus', shortcut: 'S', onSelect: () => toast('Focus started') }, { id: 'break', label: 'Take a break', onSelect: () => toast('Break started') }] }, { heading: 'Scene', items: [{ id: 'sky', label: 'Morning sky', onSelect: () => {} }, { id: 'lake', label: 'Lake', onSelect: () => {} }] }]} />
      <Toaster />
    </main>
  )
}
