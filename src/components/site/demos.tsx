'use client'
import * as React from 'react'
import {
  GlassSurface, GlassBackdrop, GlassBar, GlassBarLink, LiquidSlider, GlassTabs, BeadSwitch, toast, LensPicker,
  LiquidProgress, LiquidRing, CommandPalette, GlassCard, GlassCardTitle, GlassCardDescription,
  PourDialog, PourDialogTrigger, PourDialogContent, PourDialogHeader, PourDialogTitle, PourDialogDescription, PourDialogFooter, PourDialogClose,
  GlassButton, GlassInput, BubbleCheckbox, GlassTooltip, GlassTooltipProvider, GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassPopoverClose,
  MagnifierLens, GlassDock, Thaw, ThawBlock, NumberRoll, LiquidChart, GlassSearch, GlassSelect, GlassMenu, GlassStepper, GlassIsland, type IslandPresentation,
  type SceneName,
} from '@/registry/glassui'
import { cn } from '@/registry/glassui/lib/utils'
import { setToasterOptions, useToasterOptions } from './toaster-mount'

const btn = 'px-5 py-2.5 text-sm font-medium'

function SurfaceDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <GlassButton>Start focus</GlassButton>
      <GlassSurface interactive radius={999} className="size-24" aria-hidden="true" />
      <GlassSurface asChild interactive radius="pill" material="tinted" className={cn(btn, 'text-white')}><button type="button">Save</button></GlassSurface>
    </div>
  )
}
function BackdropDemo() {
  const [s, setS] = React.useState<SceneName>('lake')
  return (
    <GlassBackdrop scene={s} className="grid h-56 w-full max-w-md place-items-center overflow-hidden rounded-3xl">
      <GlassTabs size="sm" aria-label="Scene" value={s} onValueChange={(v) => setS(v as SceneName)} options={[{ value: 'sky', label: 'Sky' }, { value: 'lake', label: 'Lake' }, { value: 'rain', label: 'Rain' }]} />
    </GlassBackdrop>
  )
}
function BarDemo() {
  // A tiny scrolling page: the bar stays pinned and its ink flips as dark and light sections pass under it.
  const sections = [
    { bg: '#eef2f4', ink: '#1f2a33', title: 'Calm mornings', body: 'Light sections keep dark ink.' },
    { bg: '#1f2a33', ink: '#eef2f4', title: 'Late nights', body: 'Over dark content the bar switches to light ink.' },
    { bg: 'linear-gradient(135deg,#f2b8a0,#9fc3dc)', ink: '#1f2a33', title: 'Colour and photos', body: 'Images count as mid-tones: the tint thickens to keep 4.5:1.' },
    { bg: '#2f6f96', ink: '#ffffff', title: 'Brand colour', body: 'Saturated colour is measured too.' },
  ]
  return (
    <div className="relative h-72 w-full max-w-md overflow-y-auto overflow-x-hidden overscroll-contain rounded-3xl [scrollbar-width:none]" tabIndex={0} aria-label="Scroll the sample page">
      <div className="sticky top-3 z-10 px-3">
        <GlassBar position="static" aria-label="Demo" className="w-full">
          <GlassBarLink href="#" active onClick={(e) => e.preventDefault()}>Home</GlassBarLink>
          <GlassBarLink href="#" onClick={(e) => e.preventDefault()}>Docs</GlassBarLink>
          <GlassBarLink href="#" onClick={(e) => e.preventDefault()}>Pricing</GlassBarLink>
        </GlassBar>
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
      <LiquidSlider aria-labelledby="demo-vol" value={v} onValueChange={setV} formatValue={(x) => `${x}%`} />
      <div className="mt-2 flex justify-between text-sm font-medium"><span>Focus window</span><span className="tabular-nums text-slate-2">{r[0]}–{r[1]} min</span></div>
      <LiquidSlider aria-label="Focus window" value={r} onValueChange={setR} minStepsBetweenThumbs={5} formatValue={(x) => `${x} minutes`} />
    </div>
  )
}
function TabsDemo() {
  return <GlassTabs aria-label="Range" defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} />
}
function SwitchDemo() {
  const [a, setA] = React.useState(true)
  const [b, setB] = React.useState(false)
  return (
    <div className="grid w-full max-w-xs gap-4 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-6">
      <label className="flex items-center justify-between gap-4 text-sm font-medium">Auto-start breaks <BeadSwitch checked={a} onCheckedChange={setA} /></label>
      <label className="flex items-center justify-between gap-4 text-sm font-medium">Sounds <BeadSwitch checked={b} onCheckedChange={setB} /></label>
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
          <GlassTabs size="sm" aria-label="Tone" value={o.tone} onValueChange={(v) => setToasterOptions({ tone: v as 'light' | 'dark' })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        </div>
        <label className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--glass-ink)]">Always expanded <BeadSwitch checked={o.expand} onCheckedChange={(v) => setToasterOptions({ expand: v })} /></label>
      </div>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Object.entries(fire).map(([k, f]) => <GlassButton key={k} size="sm" variant={k === 'Success' ? 'tinted' : 'clear'} onClick={f}>{k}</GlassButton>)}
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
        <GlassButton onClick={() => setV((x) => (x >= 100 ? 10 : Math.min(100, x + 30)))}>Add progress</GlassButton>
      </div>
    </div>
  )
}
function PaletteDemo() {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLButtonElement | null>(null)
  return (
    <>
      <GlassButton ref={ref} onClick={() => setOpen(true)}>Open commands <kbd className="rounded bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 text-xs font-medium">⌘K</kbd></GlassButton>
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
    <GlassCard tilt className="w-full max-w-xs">
      <GlassCardTitle>Today</GlassCardTitle>
      <GlassCardDescription>3 of 4 focus sessions done</GlassCardDescription>
      {/* Plain content on the card: a glass bar here would stack glass on glass. */}
      <div role="progressbar" aria-label="Daily goal" aria-valuenow={75} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-2 overflow-hidden rounded-full bg-[rgb(31_42_51/0.12)]">
        <div className="h-full w-3/4 rounded-full bg-[var(--glass-accent)]" />
      </div>
    </GlassCard>
  )
}
function DialogDemo() {
  return (
    <PourDialog>
      <PourDialogTrigger asChild><GlassButton>Open settings</GlassButton></PourDialogTrigger>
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


const I = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <GlassButton>Clear</GlassButton>
      <GlassButton variant="frosted">Frosted</GlassButton>
      <GlassButton variant="tinted" pendingLabel="Saving" successLabel="Saved" onAction={() => new Promise((r) => setTimeout(r, 1400))}>Save changes</GlassButton>
      <GlassButton variant="dark" pendingLabel="Publishing" successLabel="Published" onAction={() => new Promise((r) => setTimeout(r, 1800))}>Publish</GlassButton>
      <GlassButton size="icon" aria-label="Add"><I d="M12 5v14M5 12h14" /></GlassButton>
    </div>
  )
}
function InputDemo() {
  const [v, setV] = React.useState('')
  const bad = v.length > 0 && !/^\S+@\S+\.\S+$/.test(v)
  return (
    <div className="grid w-full max-w-sm gap-4">
      <GlassInput label="Email" type="email" value={v} onChange={(e) => setV(e.target.value)} clearable error={bad ? 'Enter an email like you@example.com' : undefined} description="We only use it to send your weekly summary." leading={<I d="M4 6h16v12H4zM4 7l8 6 8-6" />} />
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
        <BubbleCheckbox checked={all} onCheckedChange={(c) => setItems(items.map(() => c === true))} /> Today's rituals
      </label>
      {labels.map((l, i) => (
        <label key={l} className="flex items-center gap-3 text-sm">
          <BubbleCheckbox checked={items[i]} onCheckedChange={(c) => setItems(items.map((x, j) => (j === i ? c === true : x)))} /> {l}
        </label>
      ))}
    </div>
  )
}
function TooltipDemo() {
  return (
    <GlassTooltipProvider>
      <div className="flex items-center gap-3">
        {[['Bold', 'M7 5h6a4 4 0 0 1 0 8H7zM7 13h7a4 4 0 0 1 0 8H7z'], ['Italic', 'M10 5h8M6 19h8M14 5l-4 14'], ['Link', 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1']].map(([n, d], i) => (
          <GlassTooltip key={n} content={i === 2 ? 'Link (dark tone)' : n} tone={i === 2 ? 'dark' : 'light'} side={i === 1 ? 'bottom' : 'top'}>
            <GlassButton size="icon" aria-label={n}><I d={d} /></GlassButton>
          </GlassTooltip>
        ))}
      </div>
    </GlassTooltipProvider>
  )
}
function PopoverDemo() {
  const [mins, setMins] = React.useState([10])
  return (
    <GlassPopover>
      <GlassPopoverTrigger asChild><GlassButton>Remind me</GlassButton></GlassPopoverTrigger>
      <GlassPopoverContent>
        <p className="font-display text-base font-semibold">Remind me in {mins[0]} minutes</p>
        <p className="mt-1 text-sm text-slate-2">We will nudge you once, quietly.</p>
        <LiquidSlider className="mt-3" aria-label="Minutes" min={5} max={60} step={5} value={mins} onValueChange={setMins} />
        <div className="mt-3 flex justify-end"><GlassPopoverClose asChild><GlassButton size="sm" variant="tinted">Set reminder</GlassButton></GlassPopoverClose></div>
      </GlassPopoverContent>
    </GlassPopover>
  )
}
function MagnifierDemo() {
  return <MagnifierLens scene="lake" alt="A calm lake at dawn with ripples" className="h-64 w-full max-w-md" size={150} />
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
  return <GlassDock aria-label="Apps" items={items.map((it) => ({ id: it.id, label: it.label, icon: <I d={it.d} />, active: active === it.id, onSelect: () => setActive(it.id) }))} />
}
function ThawDemo() {
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => { if (!loading) return; const t = window.setTimeout(() => setLoading(false), 2600); return () => window.clearTimeout(t) }, [loading])
  return (
    <div className="grid w-full max-w-sm justify-items-center gap-3">
      <Thaw loading={loading} className="w-full">
        <div className="flex items-center gap-4 rounded-[26px] bg-white/80 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)] p-5">
          <span className="grid size-12 place-items-center rounded-full bg-[linear-gradient(135deg,#9fc3dc,#f2b8a0)] font-display text-lg font-semibold text-white">AK</span>
          <div className="min-w-0"><p className="font-medium">Ada Kim</p><p className="text-sm text-slate-2">Finished 6 focus sessions today</p></div>
        </div>
      </Thaw>
      <div className="flex w-full items-center gap-3"><ThawBlock className="size-9" radius="pill" /><div className="grid flex-1 gap-2"><ThawBlock className="h-3 w-3/4" /><ThawBlock className="h-3 w-1/2" /></div></div>
      <GlassButton size="sm" onClick={() => setLoading(true)} disabled={loading}>Load again</GlassButton>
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
      <GlassTabs size="sm" aria-label="Range" value={String(i)} onValueChange={(v) => setI(Number(v))} options={['Day', 'Week', 'Month', 'Year'].map((l, k) => ({ value: String(k), label: l }))} />
    </div>
  )
}
function ChartDemo() {
  const [week, setWeek] = React.useState(0)
  const sets = [[2.5, 3.2, 1.8, 4.1, 3.6, 1.2, 0.8], [3.1, 2.2, 3.8, 2.9, 4.4, 2.0, 1.6]]
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return (
    <div className="grid w-full max-w-md gap-3">
      <LiquidChart label="Focus hours" unit="h" max={5} height={170} data={days.map((d, i) => ({ label: d, value: sets[week][i] }))} />
      <div className="flex justify-center"><GlassTabs size="sm" aria-label="Week" value={String(week)} onValueChange={(v) => setWeek(Number(v))} options={[{ value: '0', label: 'This week' }, { value: '1', label: 'Last week' }]} /></div>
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
      <GlassSearch label="Search apps, files and people" placeholder="Search apps, files, people" items={items} maxRows={4} onSelect={(it) => toast(`Opened ${it.label}`)} />
      <p className="mt-3 text-center text-sm text-slate-2">Try “no”, then pick a group chip.</p>
    </div>
  )
}

function SelectDemo() {
  return (
    <GlassSelect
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
        <GlassMenu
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
        </GlassMenu>
      </div>
    </div>
  )
}

function StepperDemo() {
  return (
    // A plain booking form (content) with glass controls on it: glass belongs to the controls.
    <div className="grid w-full max-w-xs gap-4 rounded-[26px] bg-white/80 p-5 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]">
      <GlassStepper label="Guests" defaultValue={2} min={1} max={12} className="justify-between" />
      <GlassStepper label="Nights" defaultValue={3} min={1} max={30} className="justify-between" />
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

function IslandDemo() {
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
    <div className="grid w-full max-w-xl gap-6">
      <GlassIsland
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
      <div aria-hidden="true" className="h-32" />
      <div className="grid justify-items-center gap-3 rounded-[26px] bg-white/80 p-4 shadow-[0_0_0_0.5px_rgb(31_42_51/0.1),0_18px_40px_-24px_rgb(20_32_42/0.35)]">
        <GlassTabs aria-label="Presentation" value={pres} onValueChange={(v) => setPres(v as IslandPresentation)} options={[{ value: 'idle', label: 'Idle' }, { value: 'compact', label: 'Compact' }, { value: 'minimal', label: 'Minimal' }, { value: 'expanded', label: 'Expanded' }]} />
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium">
          <label className="flex items-center gap-2">Second activity <BeadSwitch checked={music} onCheckedChange={setMusic} /></label>
          <GlassButton size="sm" onClick={() => setAlert((a) => a + 1)}>Send an alert</GlassButton>
        </div>
      </div>
    </div>
  )
}

export const demos: Record<string, React.ComponentType> = {
  'glass-island': IslandDemo,
  'glass-stepper': StepperDemo,
  'glass-select': SelectDemo,
  'glass-menu': MenuDemo,
  'glass-surface': SurfaceDemo,
  'glass-backdrop': BackdropDemo,
  'glass-bar': BarDemo,
  'liquid-slider': SliderDemo,
  'glass-tabs': TabsDemo,
  'bead-switch': SwitchDemo,
  'merge-toasts': ToastDemo,
  'lens-picker': PickerDemo,
  'liquid-progress': ProgressDemo,
  'command-palette': PaletteDemo,
  'glass-card': CardDemo,
  'pour-dialog': DialogDemo,
  'glass-button': ButtonDemo,
  'glass-input': InputDemo,
  'bubble-checkbox': CheckboxDemo,
  'glass-tooltip': TooltipDemo,
  'glass-popover': PopoverDemo,
  'magnifier-lens': MagnifierDemo,
  'glass-dock': DockDemo,
  'thaw-skeleton': ThawDemo,
  'number-roll': NumberRollDemo,
  'liquid-chart': ChartDemo,
  'glass-search': SearchDemo,
}

/** A live demo on its own stage backdrop. */
const stageFor: Record<string, SceneName> = { 'glass-backdrop': 'paper', 'magnifier-lens': 'paper' }

function CompactToastDemo() {
  return (
    <div className="grid justify-items-center gap-3">
      <div className="flex gap-2">
        <GlassButton variant="tinted" onClick={() => toast.success('Session saved', { description: 'Synced to all your devices.' })}>Save</GlassButton>
        <GlassButton onClick={() => { toast.promise(new Promise((r) => setTimeout(r, 1400)), { loading: 'Uploading…', success: 'Uploaded', error: 'Failed' }) }}>Upload</GlassButton>
      </div>
      <p className="rounded-full bg-white/55 px-3 py-1 text-[13px] text-slate backdrop-blur-sm">Press a few times</p>
    </div>
  )
}
// Smaller versions for tight tiles (home page).
function CompactMagnifierDemo() {
  return <MagnifierLens scene="lake" alt="A calm lake at dawn with ripples" className="h-52 w-full" size={130} />
}
const compactDemos: Record<string, () => React.ReactElement> = { 'merge-toasts': CompactToastDemo, 'magnifier-lens': CompactMagnifierDemo }

export function DemoStage({ slug, className, scene, compact }: { slug: string; className?: string; scene?: SceneName; compact?: boolean }) {
  const Demo = (compact && compactDemos[slug]) || demos[slug]
  scene ??= stageFor[slug] ?? 'studio'
  return (
    <GlassBackdrop scene={scene} className={cn('grid place-items-center overflow-hidden rounded-[28px] p-6', className)}>
      {Demo ? <Demo /> : null}
    </GlassBackdrop>
  )
}
