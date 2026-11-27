'use client'
import * as React from 'react'
import {
  GlassSurface, GlassBackdrop, GlassBar, GlassBarLink, LiquidSlider, DropletSegmented, BeadSwitch, toast, LensPicker,
  LiquidProgress, LiquidRing, CommandPalette, GlassCard, GlassCardTitle, GlassCardDescription,
  PourDialog, PourDialogTrigger, PourDialogContent, PourDialogHeader, PourDialogTitle, PourDialogDescription, PourDialogFooter, PourDialogClose,
  type SceneName,
} from '@/registry/meniscus'
import { cn } from '@/registry/meniscus/lib/utils'

const btn = 'px-5 py-2.5 text-sm font-medium'

function SurfaceDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <GlassSurface asChild interactive radius="pill" className={btn}><button type="button">Start focus</button></GlassSurface>
      <GlassSurface interactive radius={999} className="size-24" aria-hidden="true" />
      <GlassSurface asChild interactive radius="pill" material="tinted" className={cn(btn, 'text-white')}><button type="button">Save</button></GlassSurface>
    </div>
  )
}
function BackdropDemo() {
  const [s, setS] = React.useState<SceneName>('lake')
  return (
    <GlassBackdrop scene={s} className="grid h-56 w-full max-w-md place-items-center overflow-hidden rounded-3xl">
      <DropletSegmented size="sm" aria-label="Scene" value={s} onValueChange={(v) => setS(v as SceneName)} options={[{ value: 'sky', label: 'Sky' }, { value: 'lake', label: 'Lake' }, { value: 'rain', label: 'Rain' }]} />
    </GlassBackdrop>
  )
}
function BarDemo() {
  return (
    <GlassBar position="static" aria-label="Demo" className="w-full max-w-md">
      <GlassBarLink href="#" active onClick={(e) => e.preventDefault()}>Home</GlassBarLink>
      <GlassBarLink href="#" onClick={(e) => e.preventDefault()}>Docs</GlassBarLink>
      <GlassBarLink href="#" onClick={(e) => e.preventDefault()}>Pricing</GlassBarLink>
      <span className="ml-auto" />
      <GlassSurface asChild interactive radius="pill" material="tinted" className="px-4 py-2 text-sm font-medium text-white"><button type="button">Sign in</button></GlassSurface>
    </GlassBar>
  )
}
function SliderDemo() {
  const [v, setV] = React.useState([62])
  return (
    <GlassCard className="grid w-full max-w-sm gap-2">
      <div className="flex justify-between text-sm font-medium"><span id="demo-vol">Volume</span><span className="tabular-nums text-slate-2">{v[0]}%</span></div>
      <LiquidSlider aria-labelledby="demo-vol" value={v} onValueChange={setV} formatValue={(x) => `${x}%`} showValue />
    </GlassCard>
  )
}
function SegmentedDemo() {
  return <DropletSegmented aria-label="Range" defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} />
}
function SwitchDemo() {
  const [a, setA] = React.useState(true)
  const [b, setB] = React.useState(false)
  return (
    <GlassCard className="grid w-full max-w-xs gap-4">
      <label className="flex items-center justify-between gap-4 text-sm font-medium">Auto-start breaks <BeadSwitch checked={a} onCheckedChange={setA} /></label>
      <label className="flex items-center justify-between gap-4 text-sm font-medium">Sounds <BeadSwitch checked={b} onCheckedChange={setB} /></label>
    </GlassCard>
  )
}
const messages = ['Session complete', 'Break is over', 'Task added', 'Goal reached', 'Synced to calendar']
function ToastDemo() {
  const n = React.useRef(0)
  return (
    <div className="grid justify-items-center gap-3">
      <GlassSurface asChild interactive radius="pill" className={btn}>
        <button type="button" onClick={() => { toast(messages[n.current++ % messages.length], { description: 'Click again to watch them merge.' }) }}>Show a notification</button>
      </GlassSurface>
      <p className="text-sm text-slate-2">They appear at the bottom of the window.</p>
    </div>
  )
}
function PickerDemo() {
  const [h, setH] = React.useState<string | number>(9)
  const [m, setM] = React.useState<string | number>(30)
  return (
    <div className="flex items-center gap-2">
      <LensPicker aria-label="Hours" values={Array.from({ length: 24 }, (_, i) => i)} value={h} onValueChange={setH} format={(v) => String(v).padStart(2, '0')} width={92} />
      <span className="font-display text-3xl text-slate-2" aria-hidden="true">:</span>
      <LensPicker aria-label="Minutes" values={Array.from({ length: 12 }, (_, i) => i * 5)} value={m} onValueChange={setM} format={(v) => String(v).padStart(2, '0')} width={92} />
    </div>
  )
}
function ProgressDemo() {
  const [v, setV] = React.useState(35)
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <LiquidRing value={v} size={168} aria-label="Session" valueText={`${v}%`}><span className="font-display text-3xl tabular-nums">{v}%</span></LiquidRing>
      <div className="grid w-56 gap-3">
        <LiquidProgress value={v} aria-label="Upload" />
        <GlassSurface asChild interactive radius="pill" className={btn}><button type="button" onClick={() => setV((x) => (x >= 100 ? 10 : Math.min(100, x + 30)))}>Add progress</button></GlassSurface>
      </div>
    </div>
  )
}
function PaletteDemo() {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLButtonElement | null>(null)
  return (
    <>
      <GlassSurface asChild interactive radius="pill" className={btn}>
        <button ref={ref} type="button" onClick={() => setOpen(true)}>Open commands <kbd className="ml-2 rounded bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 text-xs">⌘K</kbd></button>
      </GlassSurface>
      <CommandPalette open={open} onOpenChange={setOpen} hotkey={false} originRef={ref} groups={[
        { heading: 'Suggestions', items: [
          { id: 'new', label: 'New document', shortcut: 'N', onSelect: () => toast('New document') },
          { id: 'share', label: 'Share', onSelect: () => toast('Link copied') },
          { id: 'theme', label: 'Change scene', onSelect: () => toast('Scene changed') },
        ] },
        { heading: 'Navigation', items: [
          { id: 'docs', label: 'Go to docs', onSelect: () => {} },
          { id: 'tuner', label: 'Open the glass tuner', onSelect: () => {} },
        ] },
      ]} />
    </>
  )
}
function CardDemo() {
  return (
    <GlassCard tilt className="w-full max-w-xs">
      <GlassCardTitle>Today</GlassCardTitle>
      <GlassCardDescription>3 of 4 focus sessions done</GlassCardDescription>
      <LiquidProgress value={75} aria-label="Daily goal" className="mt-4" />
    </GlassCard>
  )
}
function DialogDemo() {
  return (
    <PourDialog>
      <GlassSurface asChild interactive radius="pill" className={btn}><PourDialogTrigger>Open settings</PourDialogTrigger></GlassSurface>
      <PourDialogContent>
        <PourDialogHeader><PourDialogTitle>Settings</PourDialogTitle><PourDialogDescription>Pick how long a focus session lasts.</PourDialogDescription></PourDialogHeader>
        <LiquidSlider aria-label="Session length" defaultValue={[25]} max={90} />
        <PourDialogFooter>
          <GlassSurface asChild interactive radius="pill" material={{ base: 'tinted', tint: [0.12, 0.16, 0.2, 0.9] }} className="px-5 py-2.5 text-sm font-semibold text-white"><PourDialogClose>Done</PourDialogClose></GlassSurface>
        </PourDialogFooter>
      </PourDialogContent>
    </PourDialog>
  )
}

export const demos: Record<string, React.ComponentType> = {
  'glass-surface': SurfaceDemo,
  'glass-backdrop': BackdropDemo,
  'glass-bar': BarDemo,
  'liquid-slider': SliderDemo,
  'droplet-segmented': SegmentedDemo,
  'bead-switch': SwitchDemo,
  'merge-toasts': ToastDemo,
  'lens-picker': PickerDemo,
  'liquid-progress': ProgressDemo,
  'command-palette': PaletteDemo,
  'glass-card': CardDemo,
  'pour-dialog': DialogDemo,
}

/** A live demo on its own stage backdrop. */
const stageFor: Record<string, SceneName> = {
  'glass-surface': 'stage', 'glass-backdrop': 'paper', 'glass-bar': 'dawn', 'liquid-slider': 'paper', 'droplet-segmented': 'stage',
  'bead-switch': 'dawn', 'merge-toasts': 'paper', 'lens-picker': 'stage', 'liquid-progress': 'dawn', 'command-palette': 'paper',
  'glass-card': 'stage', 'pour-dialog': 'dawn',
}

export function DemoStage({ slug, className, scene }: { slug: string; className?: string; scene?: SceneName }) {
  const Demo = demos[slug]
  scene ??= stageFor[slug] ?? 'stage'
  return (
    <GlassBackdrop scene={scene} className={cn('grid place-items-center overflow-hidden rounded-[28px] p-6', className)}>
      {Demo ? <Demo /> : null}
    </GlassBackdrop>
  )
}
