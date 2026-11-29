'use client'
import * as React from 'react'
import {
  Surface, Backdrop, Navbar, NavbarLink, Slider, Tabs, Switch, toast, Picker,
  Progress, ProgressRing, CommandPalette, Card, CardTitle, CardDescription,
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose,
  Button, Input, Checkbox, Tooltip, TooltipProvider, Popover, PopoverTrigger, PopoverContent, PopoverClose,
  Magnifier, Dock, Skeleton, SkeletonBlock, NumberRoll, Chart, Search, Select, Menu, Stepper, Island, type IslandPresentation, ScrollEdge, PageControl, Gauge, Sheet, SheetTrigger, SheetContent, SheetClose, TabBar, ContextMenu,
  type SceneName,
} from '@/registry/glassui'
import { cn } from '@/registry/glassui/lib/utils'
import { setToasterOptions, useToasterOptions } from './toaster-mount'

const btn = 'px-5 py-2.5 text-sm font-medium'

function SurfaceDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <Button>Start focus</Button>
      <Surface interactive radius={999} className="size-24" aria-hidden="true" />
      <Surface asChild interactive radius="pill" material="tinted" className={cn(btn, 'text-white')}><button type="button">Save</button></Surface>
    </div>
  )
}
function BackdropDemo() {
  const [s, setS] = React.useState<SceneName>('lake')
  return (
    <Backdrop scene={s} className="grid h-56 w-full max-w-md place-items-center overflow-hidden rounded-3xl">
      <Tabs size="sm" aria-label="Scene" value={s} onValueChange={(v) => setS(v as SceneName)} options={[{ value: 'sky', label: 'Sky' }, { value: 'lake', label: 'Lake' }, { value: 'rain', label: 'Rain' }]} />
    </Backdrop>
  )
}
function BarDemo({ compact = false }: { compact?: boolean }) {
  // A tiny scrolling page: the bar stays pinned and its ink flips as dark and light sections pass under it.
  const sections = [
    { bg: '#eef2f4', ink: '#1f2a33', title: 'Calm mornings', body: 'Light sections keep dark ink.' },
    { bg: '#1f2a33', ink: '#eef2f4', title: 'Late nights', body: 'Over dark content the bar switches to light ink.' },
    { bg: 'linear-gradient(135deg,#f2b8a0,#9fc3dc)', ink: '#1f2a33', title: 'Colour and photos', body: 'Images count as mid-tones: the tint thickens to keep 4.5:1.' },
    { bg: '#2f6f96', ink: '#ffffff', title: 'Brand colour', body: 'Saturated colour is measured too.' },
  ]
  return (
    <div className={cn('relative w-full max-w-md overflow-y-auto overflow-x-hidden overscroll-contain rounded-3xl [scrollbar-width:none]', compact ? 'h-60' : 'h-72')} tabIndex={0} role="region" aria-label="Scroll the sample page">
      <div className="sticky top-3 z-10 px-3">
        <Navbar position="static" aria-label="Demo" className="w-full">
          <NavbarLink href="#" active onClick={(e) => e.preventDefault()}>Home</NavbarLink>
          <NavbarLink href="#" onClick={(e) => e.preventDefault()}>Docs</NavbarLink>
          <NavbarLink href="#" onClick={(e) => e.preventDefault()}>Pricing</NavbarLink>
        </Navbar>
      </div>
      <div className="-mt-16">
        {sections.map((x) => (
          <section key={x.title} className="flex h-48 flex-col justify-end p-6" style={{ background: x.bg, color: x.ink }}>
            <p className="font-display text-xl font-medium">{x.title}</p>
            <p className="mt-1 text-sm opacity-80">{x.body}</p>
          </section>
        ))}
      </div>
      <p className="pointer-events-none absolute bottom-2 right-3 text-xs text-white/80 mix-blend-difference">Scroll ↓</p>
    </div>
  )
}
function SliderDemo() {
  const [v, setV] = React.useState([62])
  const [r, setR] = React.useState([25, 70])
  return (
    <div className="grid w-full max-w-sm gap-2 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-6">
      <div className="flex justify-between text-sm font-medium"><span id="demo-vol">Volume</span><span className="tabular-nums text-slate-2">{v[0]}%</span></div>
      <Slider aria-labelledby="demo-vol" value={v} onValueChange={setV} formatValue={(x) => `${x}%`} />
      <div className="mt-2 flex justify-between text-sm font-medium"><span>Focus window</span><span className="tabular-nums text-slate-2">{r[0]}–{r[1]} min</span></div>
      <Slider aria-label="Focus window" value={r} onValueChange={setR} minStepsBetweenThumbs={5} formatValue={(x) => `${x} minutes`} />
    </div>
  )
}
function TabsDemo() {
  return <Tabs aria-label="Range" defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} />
}
function SwitchDemo() {
  const [a, setA] = React.useState(true)
  const [b, setB] = React.useState(false)
  return (
    <div className="grid w-full max-w-xs gap-4 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-6">
      <label className="flex items-center justify-between gap-4 text-sm font-medium">Auto-start breaks <Switch checked={a} onCheckedChange={setA} /></label>
      <label className="flex items-center justify-between gap-4 text-sm font-medium">Sounds <Switch checked={b} onCheckedChange={setB} /></label>
    </div>
  )
}
const POSITIONS = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const
function ToastDemo() {
  const o = useToasterOptions()
  const fire: Record<string, () => void> = {
    Success: () => toast.success('Session saved', { description: 'Synced to all your devices.' }),
    Error: () => toast.error('Could not sync', { description: 'You are offline. We will retry.' }),
    Info: () => toast.info('Break in 5 minutes', { description: 'Finish your thought.' }),
    Action: () => toast('Task archived', { description: 'Write the release notes', action: { label: 'Undo', onClick: () => toast.success('Task restored') } }),
    Promise: () => { toast.promise(new Promise((r) => setTimeout(r, 1600)), { loading: 'Uploading recording…', success: 'Recording uploaded', error: 'Upload failed' }) },
    Custom: () => toast('Focus streak: 7 days', { description: 'Your longest yet.', icon: <I d="M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 4 4 0-3-1-5 0-7z" /> }),
  }
  return (
    <div className="grid w-full max-w-xl gap-5 sm:grid-cols-[180px_1fr] sm:items-center">
      <div className="grid gap-2.5 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-3.5">
        <p className="text-xs font-semibold text-[var(--glass-ink)]" id="pos-label">Position</p>
        <div role="radiogroup" aria-labelledby="pos-label" className="relative grid aspect-[16/10] grid-cols-3 grid-rows-2 rounded-2xl border border-white/70 bg-white/45 p-2 shadow-[inset_0_1px_0_#fff,0_8px_20px_-12px_rgb(31_42_51/0.35)] backdrop-blur-md">
          {POSITIONS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={o.position === p}
              aria-label={p.replace('-', ' ')}
              onClick={() => { setToasterOptions({ position: p }); toast(`Now ${p.replace('-', ' ')}`, { description: 'New toasts appear here.' }) }}
              className={cn('group grid p-1', p.startsWith('top') ? 'items-start' : 'items-end', p.endsWith('left') ? 'justify-items-start' : p.endsWith('right') ? 'justify-items-end' : 'justify-items-center')}
            >
              <span className="h-2.5 w-10 rounded-full bg-slate/15 transition-all duration-300 group-hover:bg-slate/35 group-aria-checked:w-12 group-aria-checked:bg-[var(--glass-accent)] group-aria-checked:shadow-[0_2px_8px_-2px_var(--glass-accent)] group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-solid group-focus-visible:outline-[var(--glass-focus)]" />
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2 pt-1">
          <Tabs size="sm" aria-label="Tone" value={o.tone} onValueChange={(v) => setToasterOptions({ tone: v as 'light' | 'dark' })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        </div>
        <label className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--glass-ink)]">Always expanded <Switch checked={o.expand} onCheckedChange={(v) => setToasterOptions({ expand: v })} /></label>
      </div>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Object.entries(fire).map(([k, f]) => <Button key={k} size="sm" variant={k === 'Success' ? 'tinted' : 'clear'} onClick={f}>{k}</Button>)}
        </div>
        <p className="rounded-full bg-white/55 px-3 py-1.5 text-center text-[13px] text-slate backdrop-blur-sm">Fire a few: they tuck into one stack. Hover to fan out, swipe to dismiss.</p>
      </div>
    </div>
  )
}
function PickerDemo() {
  const [h, setH] = React.useState<string | number>(9)
  const [m, setM] = React.useState<string | number>(30)
  return (
    <div className="flex items-center gap-2">
      <Picker aria-label="Hours" values={Array.from({ length: 24 }, (_, i) => i)} value={h} onValueChange={setH} format={(v) => String(v).padStart(2, '0')} width={92} />
      <span className="font-display text-3xl text-slate-2" aria-hidden="true">:</span>
      <Picker aria-label="Minutes" values={Array.from({ length: 12 }, (_, i) => i * 5)} value={m} onValueChange={setM} format={(v) => String(v).padStart(2, '0')} width={92} />
    </div>
  )
}
function ProgressDemo({ compact = false }: { compact?: boolean }) {
  const [v, setV] = React.useState(35)
  return (
    <div className={cn('flex items-center justify-center', compact ? 'gap-5' : 'flex-wrap gap-8')}>
      <ProgressRing value={v} size={compact ? 116 : 168} aria-label="Session" valueText={`${v}%`}><span className={cn('font-display tabular-nums', compact ? 'text-2xl' : 'text-3xl')}>{v}%</span></ProgressRing>
      <div className={cn('grid gap-3', compact ? 'w-36' : 'w-56')}>
        <Progress value={v} aria-label="Upload" />
        <Button onClick={() => setV((x) => (x >= 100 ? 10 : Math.min(100, x + 30)))}>Add progress</Button>
      </div>
    </div>
  )
}
function PaletteDemo() {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLButtonElement | null>(null)
  return (
    <>
      <Button ref={ref} onClick={() => setOpen(true)}>Open commands <kbd className="rounded bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 text-xs font-medium">⌘K</kbd></Button>
      <CommandPalette open={open} onOpenChange={setOpen} originRef={ref} groups={[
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
    <Card tilt className="w-full max-w-xs">
      <CardTitle>Today</CardTitle>
      <CardDescription>3 of 4 focus sessions done</CardDescription>
      {/* Plain content on the card: a glass bar here would stack glass on glass. */}
      <div role="progressbar" aria-label="Daily goal" aria-valuenow={75} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-2 overflow-hidden rounded-full bg-[rgb(31_42_51/0.12)]">
        <div className="h-full w-3/4 rounded-full bg-[var(--glass-accent)]" />
      </div>
    </Card>
  )
}
function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button>Open settings</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Settings</DialogTitle><DialogDescription>Pick how long a focus session lasts.</DialogDescription></DialogHeader>
        <Slider aria-label="Session length" defaultValue={[25]} max={90} />
        <DialogFooter>
          <Surface asChild interactive radius="pill" material={{ base: 'tinted', tint: [0.12, 0.16, 0.2, 0.9] }} className="px-5 py-2.5 text-sm font-semibold text-white"><DialogClose>Done</DialogClose></Surface>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


const I = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>Clear</Button>
      <Button variant="frosted">Frosted</Button>
      <Button variant="tinted" pendingLabel="Saving" successLabel="Saved" onAction={() => new Promise((r) => setTimeout(r, 1400))}>Save changes</Button>
      <Button variant="dark" pendingLabel="Publishing" successLabel="Published" onAction={() => new Promise((r) => setTimeout(r, 1800))}>Publish</Button>
      <Button size="icon" aria-label="Add"><I d="M12 5v14M5 12h14" /></Button>
    </div>
  )
}
function InputDemo() {
  const [v, setV] = React.useState('')
  const bad = v.length > 0 && !/^\S+@\S+\.\S+$/.test(v)
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Input label="Email" type="email" value={v} onChange={(e) => setV(e.target.value)} clearable error={bad ? 'Enter an email like you@example.com' : undefined} description="We only use it to send your weekly summary." leading={<I d="M4 6h16v12H4zM4 7l8 6 8-6" />} />
    </div>
  )
}
function CheckboxDemo() {
  const [items, setItems] = React.useState([true, false, false])
  const all = items.every(Boolean) ? true : items.some(Boolean) ? 'indeterminate' : false
  const labels = ['Morning pages', 'Deep work block', 'Evening walk']
  return (
    <div className="grid w-full max-w-xs gap-3 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-6">
      <label className="flex items-center gap-3 border-b border-[rgb(31_42_51/0.1)] pb-3 text-sm font-semibold">
        <Checkbox checked={all} onCheckedChange={(c) => setItems(items.map(() => c === true))} /> Today's rituals
      </label>
      {labels.map((l, i) => (
        <label key={l} className="flex items-center gap-3 text-sm">
          <Checkbox checked={items[i]} onCheckedChange={(c) => setItems(items.map((x, j) => (j === i ? c === true : x)))} /> {l}
        </label>
      ))}
    </div>
  )
}
function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-3">
        {[['Bold', 'M7 5h6a4 4 0 0 1 0 8H7zM7 13h7a4 4 0 0 1 0 8H7z'], ['Italic', 'M10 5h8M6 19h8M14 5l-4 14'], ['Link', 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1']].map(([n, d], i) => (
          <Tooltip key={n} content={i === 2 ? 'Link (dark tone)' : n} tone={i === 2 ? 'dark' : 'light'} side={i === 1 ? 'bottom' : 'top'}>
            <Button size="icon" aria-label={n}><I d={d} /></Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
function PopoverDemo() {
  const [mins, setMins] = React.useState([10])
  return (
    <Popover>
      <PopoverTrigger asChild><Button>Remind me</Button></PopoverTrigger>
      <PopoverContent>
        <p className="font-display text-base font-semibold">Remind me in {mins[0]} minutes</p>
        <p className="mt-1 text-sm text-slate-2">We will nudge you once, quietly.</p>
        <Slider className="mt-3" aria-label="Minutes" min={5} max={60} step={5} value={mins} onValueChange={setMins} />
        <div className="mt-3 flex justify-end"><PopoverClose asChild><Button size="sm" variant="tinted">Set reminder</Button></PopoverClose></div>
      </PopoverContent>
    </Popover>
  )
}
function MagnifierDemo() {
  return <Magnifier scene="lake" alt="A calm lake at dawn with ripples" className="h-64 w-full max-w-md" size={150} />
}
function DockDemo() {
  const [active, setActive] = React.useState('focus')
  const items = [
    { id: 'focus', label: 'Focus', d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4l3 2' },
    { id: 'notes', label: 'Notes', d: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4' },
    { id: 'music', label: 'Sounds', d: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' },
    { id: 'stats', label: 'Stats', d: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
    { id: 'settings', label: 'Settings', d: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2' },
  ]
  return <Dock aria-label="Apps" items={items.map((it) => ({ id: it.id, label: it.label, icon: <I d={it.d} />, active: active === it.id, onSelect: () => setActive(it.id) }))} />
}
function ThawDemo() {
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => { if (!loading) return; const t = window.setTimeout(() => setLoading(false), 2600); return () => window.clearTimeout(t) }, [loading])
  return (
    <div className="grid w-full max-w-sm justify-items-center gap-3">
      <Skeleton loading={loading} className="w-full">
        <div className="flex items-center gap-4 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-5">
          <span className="grid size-12 place-items-center rounded-full bg-[linear-gradient(135deg,#9fc3dc,#f2b8a0)] font-display text-lg font-semibold text-white">AK</span>
          <div className="min-w-0"><p className="font-medium">Ada Kim</p><p className="text-sm text-slate-2">Finished 6 focus sessions today</p></div>
        </div>
      </Skeleton>
      <div className="flex w-full items-center gap-3"><SkeletonBlock className="size-9" radius="pill" /><div className="grid flex-1 gap-2"><SkeletonBlock className="h-3 w-3/4" /><SkeletonBlock className="h-3 w-1/2" /></div></div>
      <Button size="sm" onClick={() => setLoading(true)} disabled={loading}>Load again</Button>
    </div>
  )
}
function NumberRollDemo() {
  const values = [8.4, 52.1, 214, 2480.5]
  const labels = ['today', 'this week', 'this month', 'this year']
  const [i, setI] = React.useState(1)
  return (
    <div className="grid justify-items-center gap-4">
      <p className="font-display text-6xl font-semibold tracking-[-0.03em]"><NumberRoll value={values[i]} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} suffix={<span className="ml-2 text-2xl text-slate-2">km</span>} /></p>
      <p className="text-sm text-slate-2">Distance {labels[i]}</p>
      <Tabs size="sm" aria-label="Range" value={String(i)} onValueChange={(v) => setI(Number(v))} options={['Day', 'Week', 'Month', 'Year'].map((l, k) => ({ value: String(k), label: l }))} />
    </div>
  )
}
function ChartDemo() {
  const [week, setWeek] = React.useState(0)
  const sets = [[2.5, 3.2, 1.8, 4.1, 3.6, 1.2, 0.8], [3.1, 2.2, 3.8, 2.9, 4.4, 2.0, 1.6]]
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return (
    <div className="grid w-full max-w-md gap-3">
      <Chart label="Focus hours" unit="h" max={5} height={170} data={days.map((d, i) => ({ label: d, value: sets[week][i] }))} />
      <div className="flex justify-center"><Tabs size="sm" aria-label="Week" value={String(week)} onValueChange={(v) => setWeek(Number(v))} options={[{ value: '0', label: 'This week' }, { value: '1', label: 'Last week' }]} /></div>
    </div>
  )
}

function SearchDemo() {
  const items = [
    { value: 'notes', label: 'Notes', group: 'Apps', icon: <I d="M6 3h9l3 3v15H6zM9 9h6M9 13h6" /> },
    { value: 'music', label: 'Music', group: 'Apps', icon: <I d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" /> },
    { value: 'focus', label: 'Focus timer', group: 'Apps', icon: <I d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4l3 2" /> },
    { value: 'q3', label: 'Q3 roadmap.pdf', group: 'Files', hint: '2.4 MB', icon: <I d="M6 3h9l3 3v15H6z" /> },
    { value: 'brand', label: 'Brand guidelines.fig', group: 'Files', hint: 'Shared', icon: <I d="M6 3h9l3 3v15H6z" /> },
    { value: 'notes-mtg', label: 'Meeting notes, Nov', group: 'Files', icon: <I d="M6 3h9l3 3v15H6z" /> },
    { value: 'ada', label: 'Ada Kim', group: 'People', hint: 'Design', icon: <I d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" /> },
    { value: 'noah', label: 'Noah Patel', group: 'People', hint: 'Engineering', icon: <I d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" /> },
  ]
  return (
    <div className="w-full max-w-sm self-start pt-4">
      <Search label="Search apps, files and people" placeholder="Search apps, files, people" items={items} maxRows={4} onSelect={(it) => toast(`Opened ${it.label}`)} />
      <p className="mt-3 text-center text-sm text-slate-2">Try “no”, then pick a group chip.</p>
    </div>
  )
}

function SelectDemo() {
  return (
    <Select
      label="Delivery"
      placeholder="Choose a speed"
      options={[
        { value: 'standard', label: 'Standard' },
        { value: 'express', label: 'Express' },
        { value: 'same-day', label: 'Same day' },
        { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
      ]}
    />
  )
}

function MenuDemo() {
  const I = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  // A plain note (content) with the glass control on it: glass belongs to the controls.
  return (
    <div className="relative h-64 w-full max-w-sm rounded-[26px] bg-white/80 p-6 pr-16 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]">
      <p className="font-display text-xl font-medium tracking-tight text-slate">Groceries</p>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-2">Oat milk, lemons, basil, the good bread from the corner shop, and something for Sunday.</p>
      <div className="absolute right-3 top-3">
        <Menu
          aria-label="Note actions"
          align="end"
          className="w-11 px-0"
          items={[
            { label: 'Pin note', icon: <I d="M12 17v5M8 3h8l-1 6 3 3v2H6v-2l3-3z" />, onSelect: () => toast('Note pinned') },
            { label: 'Duplicate', icon: <I d="M8 8h11v11H8zM5 16V5h11" />, shortcut: '⌘D', onSelect: () => toast('Note duplicated') },
            { label: 'Share…', icon: <I d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />, onSelect: () => toast('Share sheet would open') },
            { type: 'separator' },
            { label: 'Delete', icon: <I d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />, destructive: true, confirm: 'Delete this note?', onSelect: () => toast.warning('Note deleted') },
          ]}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
        </Menu>
      </div>
    </div>
  )
}

function StepperDemo() {
  return (
    // A plain booking form (content) with glass controls on it: glass belongs to the controls.
    <div className="grid w-full max-w-xs gap-4 rounded-[26px] bg-white/80 p-5 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]">
      <Stepper label="Guests" defaultValue={2} min={1} max={12} className="justify-between" />
      <Stepper label="Nights" defaultValue={3} min={1} max={30} className="justify-between" />
    </div>
  )
}

function IslandRing({ value, color = '#ff9f0a', size = 18 }: { value: number; color?: string; size?: number }) {
  const r = 7, c = 2 * Math.PI * r
  return (
    <svg aria-hidden="true" viewBox="0 0 18 18" style={{ width: size, height: size }} className="-rotate-90">
      <circle cx="9" cy="9" r={r} fill="none" stroke={color} strokeOpacity="0.3" strokeWidth="2.6" />
      <circle cx="9" cy="9" r={r} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
    </svg>
  )
}
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`

function IslandDemo({ compact = false }: { compact?: boolean }) {
  const TOTAL = 25 * 60
  const [pres, setPres] = React.useState<IslandPresentation>('compact')
  const [left, setLeft] = React.useState(TOTAL - 36)
  const [running, setRunning] = React.useState(true)
  const [music, setMusic] = React.useState(false)
  const [alert, setAlert] = React.useState(0)
  React.useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearInterval(id)
  }, [running])
  const progress = 1 - left / TOTAL
  return (
    <div className={cn('grid w-full max-w-xl', compact ? 'gap-3' : 'gap-6')}>
      <Island
        label="Focus timer"
        presentation={pres}
        onPresentationChange={setPres}
        keyline="rgb(255 159 10 / 0.35)"
        leading={<span className="flex items-center gap-2 text-[#ff9f0a]"><IslandRing value={progress} />Focus</span>}
        trailing={<span className="text-[#ff9f0a]">{mmss(left)}</span>}
        minimal={<span className="text-[#ff9f0a]">{Math.ceil(left / 60)}m</span>}
        detached={music ? <svg viewBox="0 0 24 24" fill="#7ee0a4"><rect x="4" y="9" width="2.6" height="6" rx="1.3" /><rect x="8.5" y="5" width="2.6" height="14" rx="1.3" /><rect x="13" y="7" width="2.6" height="10" rx="1.3" /><rect x="17.5" y="10" width="2.6" height="4" rx="1.3" /></svg> : undefined}
        detachedLabel="Rain sounds playing"
        alert={alert || undefined}
        alertLabel="Five minutes left in this focus session"
        expanded={
          <div className="grid gap-3 pb-1">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">Write the release notes</p>
                <p className="text-[13px] font-medium text-white/60">{running ? `Break in ${Math.ceil(left / 60)} minutes` : 'Paused'}</p>
              </div>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                aria-label={running ? 'Pause timer' : 'Resume timer'}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-[#ff9f0a]/20 text-[#ff9f0a] transition-colors hover:bg-[#ff9f0a]/30"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="!size-5">{running ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l10.5-6.5z" />}</svg>
              </button>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/12"><div className="h-full rounded-full bg-[#ff9f0a] transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} /></div>
          </div>
        }
      />
      {/* Room for the island to expand into. */}
      <div aria-hidden="true" className={compact ? 'h-[6.5rem]' : 'h-32'} />
      <div className={cn('grid justify-items-center gap-3', !compact && 'rounded-[26px] bg-white/80 p-4 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]')}>
        <Tabs size="sm" aria-label="Presentation" value={pres} onValueChange={(v) => setPres(v as IslandPresentation)} options={[{ value: 'idle', label: 'Idle' }, { value: 'compact', label: 'Compact' }, { value: 'minimal', label: 'Minimal' }, { value: 'expanded', label: 'Expanded' }]} />
        {!compact && <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium">
          <label className="flex items-center gap-2">Second activity <Switch checked={music} onCheckedChange={setMusic} /></label>
          <Button size="sm" onClick={() => setAlert((a) => a + 1)}>Send an alert</Button>
        </div>}
      </div>
    </div>
  )
}

const MESSAGES = [
  ['Ada Kim', 'Draft of the release notes is in the doc.', '#9fc3dc'], ['Jonas Lee', 'Pushed the fix for the flaky test.', '#f2b8a0'],
  ['Maya Rao', 'Can we move standup to 10:30?', '#a8dcc4'], ['Sam Ortiz', 'New icons are in the Figma file.', '#d6b8f0'],
  ['Lena Park', 'Looks great, shipping it.', '#f0d58a'], ['Theo Grant', 'Lunch at the corner place?', '#9fd0dc'],
  ['Ines Duarte', 'Reviewed, two small comments.', '#f2a8b8'], ['Kai Nguyen', 'Deploy finished in 4 minutes.', '#b8d89a'],
  ['Ruth Adeyemi', 'Meeting notes attached.', '#c4c0f0'], ['Omar Haddad', 'Back online tomorrow.', '#f0c09a'],
]
function ScrollEdgeDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn('relative w-full max-w-sm overflow-hidden rounded-[26px] bg-[var(--mist,#e7ecef)] shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]', compact ? 'h-60' : 'h-80')}>
      <ScrollEdge className="h-full" size={64} viewportClassName="px-3 pb-6 pt-16" aria-label="Messages">
        <ul className="grid gap-2">
          {MESSAGES.map(([n, m, c]) => (
            <li key={n} className="flex items-center gap-3 rounded-2xl bg-white/85 p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold text-[#1f2a33]" style={{ background: c }}>{n.split(' ').map((w) => w[0]).join('')}</span>
              <div className="min-w-0"><p className="text-sm font-semibold">{n}</p><p className="truncate text-[13px] text-slate-2">{m}</p></div>
            </li>
          ))}
        </ul>
      </ScrollEdge>
      {/* The floating bar the edge effect sits under. */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center">
        <Surface material="frosted" radius="pill" className="pointer-events-auto flex h-10 items-center px-5 text-sm font-semibold">Messages</Surface>
      </div>
    </div>
  )
}

const SLIDES = [
  ['Lake at dawn', 'linear-gradient(135deg,#9fc3dc,#e8d5c4)'], ['Dunes', 'linear-gradient(135deg,#f2b8a0,#f0d58a)'],
  ['Forest', 'linear-gradient(135deg,#a8dcc4,#5f9e86)'], ['Night sky', 'linear-gradient(135deg,#3a4a6b,#9a8fc4)'], ['Coast', 'linear-gradient(135deg,#9fd0dc,#2f6f96)'],
]
function PageControlDemo() {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [progress, setProgress] = React.useState(0)
  const go = (i: number) => { const el = ref.current; if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' }) }
  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-[26px] shadow-[0_18px_40px_-24px_rgb(20_32_42/0.45)]">
      <div
        ref={ref}
        onScroll={(e) => setProgress(e.currentTarget.scrollLeft / e.currentTarget.clientWidth)}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photos carousel"
        className="flex h-64 snap-x outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)] snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SLIDES.map(([t, bg], i) => (
          <div key={t} className="relative h-full w-full shrink-0 snap-center" style={{ background: bg }} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}: ${t}`}>
            <p className="absolute left-5 top-4 font-display text-xl font-medium text-white drop-shadow">{t}</p>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-4 flex justify-center">
        <PageControl aria-label="Photos" count={SLIDES.length} value={Math.round(progress)} progress={progress} onValueChange={go} />
      </div>
    </div>
  )
}

function GaugeDemo({ compact = false }: { compact?: boolean }) {
  const [aq, setAq] = React.useState(42)
  const [battery, setBattery] = React.useState(0.72)
  if (compact) {
    // Short tiles: the two gauges and their steppers, without the cards around them.
    return (
      <div className="grid grid-cols-2 gap-6">
        <div className="grid justify-items-center gap-2">
          <Gauge label="Air quality" value={aq} max={200} size={150} segments={[{ to: 50, color: '#2f8f6a', label: 'Good' }, { to: 100, color: '#d9a42b', label: 'Fair' }, { to: 200, color: '#c4452b', label: 'Poor' }]} />
          <Stepper aria-label="Air quality index" value={aq} onValueChange={setAq} min={0} max={200} step={10} />
        </div>
        <div className="grid justify-items-center gap-2">
          <Gauge label="Battery" value={battery} min={0} max={1} size={150} format={{ style: 'percent' }} minLabel="0" maxLabel="100" colors={['#c4452b', '#d9a42b', '#2f8f6a']} />
          <Stepper aria-label="Battery level" value={battery} onValueChange={setBattery} min={0} max={1} step={0.05} format={{ style: 'percent' }} />
        </div>
      </div>
    )
  }
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <div className="grid justify-items-center gap-3 rounded-[26px] bg-white/80 p-5 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]">
        <Gauge label="Air quality" value={aq} max={200} size={180} segments={[{ to: 50, color: '#2f8f6a', label: 'Good' }, { to: 100, color: '#d9a42b', label: 'Fair' }, { to: 200, color: '#c4452b', label: 'Poor' }]} />
        <Stepper aria-label="Air quality index" value={aq} onValueChange={setAq} min={0} max={200} step={10} />
      </div>
      <div className="grid justify-items-center gap-3 rounded-[26px] bg-white/80 p-5 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]">
        <Gauge label="Battery" value={battery} min={0} max={1} size={180} format={{ style: 'percent' }} minLabel="0" maxLabel="100" colors={['#c4452b', '#d9a42b', '#2f8f6a']} />
        <Stepper aria-label="Battery level" value={battery} onValueChange={setBattery} min={0} max={1} step={0.05} format={{ style: 'percent' }} />
      </div>
    </div>
  )
}

const PLACES = [
  ['Corner Bakery', 'Bakery · 4 min walk', 'Open until 18:00'], ['Lakeside Park', 'Park · 9 min walk', 'Open 24 hours'],
  ['Northside Library', 'Library · 12 min walk', 'Open until 20:00'], ['Harbour Market', 'Market · 15 min walk', 'Opens Saturday'],
  ['Botanic Glasshouse', 'Garden · 18 min walk', 'Open until 17:00'], ['Old Town Cinema', 'Cinema · 21 min walk', 'Next show 19:40'],
  ['Riverside Café', 'Café · 23 min walk', 'Open until 22:00'], ['Museum of Light', 'Museum · 26 min walk', 'Open until 18:00'],
]
function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="tinted">Show nearby places</Button></SheetTrigger>
      <SheetContent title="Nearby" description="Drag the handle, or flick it. Pull up for the full list.">
        <ul className="grid gap-2">
          {PLACES.map(([n, k, o]) => (
            <li key={n} className="flex items-center justify-between gap-3 rounded-2xl bg-[rgb(31_42_51/0.05)] px-4 py-3">
              <div className="min-w-0"><p className="font-semibold">{n}</p><p className="text-[13px] text-[var(--glass-ink-muted)]">{k}</p></div>
              <span className="shrink-0 text-[13px] font-medium text-[#2f8f6a]">{o}</span>
            </li>
          ))}
        </ul>
        <SheetClose asChild><Button className="mt-5 w-full" variant="dark">Done</Button></SheetClose>
      </SheetContent>
    </Sheet>
  )
}

const TAB_ICONS: Record<string, string> = {
  home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  focus: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  sounds: 'M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM19 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
  inbox: 'M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6z',
}
function TabBarDemo({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = React.useState('home')
  const scroller = React.useRef<HTMLDivElement | null>(null)
  const I = ({ k }: { k: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={TAB_ICONS[k]} /></svg>
  const titles: Record<string, string> = { home: 'Home', focus: 'Focus', sounds: 'Sounds', inbox: 'Inbox' }
  return (
    <div className={cn('relative w-full max-w-sm overflow-hidden rounded-[30px] bg-[var(--mist,#e7ecef)] shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]', compact ? 'h-60' : 'h-[26rem]')}>
      <div ref={scroller} className={cn('h-full overflow-y-auto px-4 pb-28', compact ? 'pt-4' : 'pt-6')} tabIndex={0} aria-label={`${titles[tab]} content`}>
        <h3 className="font-display text-2xl font-semibold tracking-tight">{titles[tab]}</h3>
        {!compact && <p className="mt-1 text-sm text-slate-2">Scroll down: the tab bar shrinks to the current tab. Scroll up to bring it back.</p>}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="aspect-square rounded-2xl" style={{ background: SLIDES[i % SLIDES.length][1] }} />
          ))}
        </div>
      </div>
      <TabBar
        aria-label="App sections"
        className="absolute inset-x-0 bottom-4"
        value={tab}
        onValueChange={setTab}
        minimizeOnScroll={scroller}
        items={[
          { value: 'home', label: 'Home', icon: <I k="home" /> },
          { value: 'focus', label: 'Focus', icon: <I k="focus" /> },
          { value: 'sounds', label: 'Sounds', icon: <I k="sounds" /> },
          { value: 'inbox', label: 'Inbox', icon: <I k="inbox" />, badge: 3 },
        ]}
      />
    </div>
  )
}

function ContextMenuDemo() {
  const I = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  return (
    <div className="grid w-full max-w-md gap-3">
      <p className="justify-self-center rounded-full bg-white/55 px-3 py-1 text-[13px] text-slate backdrop-blur-sm">Right-click a photo, or touch and hold it.</p>
      <div className="grid grid-cols-3 gap-3">
        {SLIDES.slice(0, 3).map(([t, bg]) => (
          <ContextMenu
            key={t}
            items={[
              { label: 'Copy', icon: <I d="M8 8h11v11H8zM5 16V5h11" />, shortcut: '⌘C', onSelect: () => toast(`Copied “${t}”`) },
              { label: 'Share…', icon: <I d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />, onSelect: () => toast('Share sheet would open') },
              { label: 'Favourite', icon: <I d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />, onSelect: () => toast.success('Added to favourites') },
              { type: 'separator' },
              { label: 'Delete', icon: <I d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />, destructive: true, confirm: 'Delete this photo?', onSelect: () => toast.warning(`Deleted “${t}”`) },
            ]}
          >
            <div tabIndex={0} aria-label={`Photo: ${t}`} className="aspect-[4/5] rounded-2xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)]" style={{ background: bg }}>
              <span className="block p-2.5 text-xs font-semibold text-white drop-shadow">{t}</span>
            </div>
          </ContextMenu>
        ))}
      </div>
    </div>
  )
}

export const demos: Record<string, React.ComponentType> = {
  'context-menu': ContextMenuDemo,
  'tab-bar': TabBarDemo,
  sheet: SheetDemo,
  'scroll-edge': ScrollEdgeDemo,
  'page-control': PageControlDemo,
  gauge: GaugeDemo,
  'island': IslandDemo,
  'stepper': StepperDemo,
  'select': SelectDemo,
  'menu': MenuDemo,
  'surface': SurfaceDemo,
  'backdrop': BackdropDemo,
  'navbar': BarDemo,
  'slider': SliderDemo,
  'tabs': TabsDemo,
  'switch': SwitchDemo,
  'toast': ToastDemo,
  'picker': PickerDemo,
  'progress': ProgressDemo,
  'command-palette': PaletteDemo,
  'card': CardDemo,
  'dialog': DialogDemo,
  'button': ButtonDemo,
  'input': InputDemo,
  'checkbox': CheckboxDemo,
  'tooltip': TooltipDemo,
  'popover': PopoverDemo,
  'magnifier': MagnifierDemo,
  'dock': DockDemo,
  'skeleton': ThawDemo,
  'number-roll': NumberRollDemo,
  'chart': ChartDemo,
  'search': SearchDemo,
}

/** A live demo on its own stage backdrop. */
const stageFor: Record<string, SceneName> = { 'backdrop': 'paper', 'magnifier': 'paper' }

function CompactToastDemo() {
  return (
    <div className="grid justify-items-center gap-3">
      <div className="flex gap-2">
        <Button variant="tinted" onClick={() => toast.success('Session saved', { description: 'Synced to all your devices.' })}>Save</Button>
        <Button onClick={() => { toast.promise(new Promise((r) => setTimeout(r, 1400)), { loading: 'Uploading…', success: 'Uploaded', error: 'Failed' }) }}>Upload</Button>
      </div>
      <p className="rounded-full bg-white/55 px-3 py-1 text-[13px] text-slate backdrop-blur-sm">Press a few times</p>
    </div>
  )
}
// Smaller versions for tight tiles (home page).
function CompactMagnifierDemo() {
  return <Magnifier scene="lake" alt="A calm lake at dawn with ripples" className="h-52 w-full" size={130} />
}
const compactDemos: Record<string, () => React.ReactElement> = {
  toast: CompactToastDemo,
  magnifier: CompactMagnifierDemo,
  // Sized for the short tiles on the home and components pages.
  island: () => <IslandDemo compact />,
  'tab-bar': () => <TabBarDemo compact />,
  'scroll-edge': () => <ScrollEdgeDemo compact />,
  gauge: () => <GaugeDemo compact />,
  navbar: () => <BarDemo compact />,
  progress: () => <ProgressDemo compact />,
}

export function DemoStage({ slug, className, scene, compact }: { slug: string; className?: string; scene?: SceneName; compact?: boolean }) {
  const Demo = (compact && compactDemos[slug]) || demos[slug]
  scene ??= stageFor[slug] ?? 'studio'
  return (
    <Backdrop scene={scene} className={cn('grid place-items-center overflow-hidden rounded-[28px] p-6', className)}>
      {Demo ? <Demo /> : null}
    </Backdrop>
  )
}
