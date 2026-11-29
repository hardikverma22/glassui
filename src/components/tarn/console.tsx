'use client'
import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, ChevronDown, FileText, Info, Pause, Play, Search, Waves, Wrench } from 'lucide-react'
import {
  Backdrop, Button, Card, Checkbox, CommandPalette, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader,
  DialogTitle, Island, Menu, Popover, PopoverContent, PopoverTrigger, Select, Slider, Surface, Switch, Tabs, Toaster, toast, type CommandGroup, type MaterialProp,
} from '@/registry/glassui'
import {
  buoyStatus, contourPoint, frameFor, hourLabel, LAKES, lakeById, lakeStatus, METRICS, readingsFor, shapeOf,
  type Box, type Buoy, type Lake, type Status,
} from './lakes'
import { lakeScene, MapStore } from './lake-scene'
import { MetricChart } from './metric-chart'

const LATEST = 23
const fmt = (v: number) => v.toFixed(1)
const list = (xs: string[]) => new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(xs)
const PANEL: MaterialProp = { base: 'frosted', tint: [0.975, 0.98, 0.985, 0.9], frost: 14 }

// The latest readings never change while the page is open: rank the lakes once, worst first.
const RANKED = LAKES.map((l) => ({ lake: l, ...lakeStatus(l, LATEST) })).sort((a, b) => b.rank - a.rank)
const ALERTS = RANKED.filter((s) => s.watching.length)

/** Open on the buoy that needs attention, or the deepest one. */
function defaultBuoy(lake: Lake) {
  const worst = RANKED.find((s) => s.lake.id === lake.id)!.worst
  return worst.status.level !== 'ok' ? worst.buoy.id : lake.buoys[1].id
}

/** Lake, buoy and hour live in the URL, so a moment can be shared or bookmarked. */
function readUrl() {
  const q = new URLSearchParams(window.location.search)
  const lake = lakeById(q.get('lake') ?? RANKED[0].lake.id)
  const buoy = lake.buoys.find((b) => b.id === q.get('buoy'))?.id ?? defaultBuoy(lake)
  const h = Number(q.get('hour'))
  return { lake: lake.id, buoy, hour: q.get('hour') !== null && Number.isInteger(h) && h >= 0 && h <= LATEST ? h : LATEST }
}

export function TarnConsole() {
  const first = RANKED[0].lake
  const [lakeId, setLakeId] = React.useState(first.id)
  const lake = lakeById(lakeId)
  const [buoyId, setBuoyId] = React.useState(() => defaultBuoy(first))
  const buoy = lake.buoys.find((b) => b.id === buoyId) ?? lake.buoys[1]
  const [hour, setHour] = React.useState(LATEST)
  const [playing, setPlaying] = React.useState(false)
  const [paletteOpen, setPaletteOpen] = React.useState(false)
  const [noteOpen, setNoteOpen] = React.useState(false)
  const [fixOpen, setFixOpen] = React.useState(false)
  // Each dialog pours out of the button that opens it.
  const searchRef = React.useRef<HTMLButtonElement | null>(null)
  const noteRef = React.useRef<HTMLButtonElement | null>(null)
  const fixRef = React.useRef<HTMLButtonElement | null>(null)
  const sectionRef = React.useRef<HTMLElement | null>(null)

  const [map] = React.useState(() => new MapStore(first))
  const [scene] = React.useState(() => lakeScene(map))

  // Wide screens: the chart fills the window behind everything, centred on the map column.
  // Narrow screens: the chart lives inside the map section and scrolls with the page.
  const [geo, setGeo] = React.useState<{ wide: boolean; box: Box; off: { x: number; y: number } } | null>(null)
  React.useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const measure = () => {
      const wide = window.innerWidth >= 1100
      const r = el.getBoundingClientRect()
      setGeo({ wide, box: wide ? { x: r.left, y: r.top, w: r.width, h: r.height } : { x: 0, y: 0, w: r.width, h: r.height }, off: wide ? { x: r.left, y: r.top } : { x: 0, y: 0 } })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])
  React.useEffect(() => { if (geo) map.setBox(geo.box) }, [geo, map])

  const goLake = (id: string) => {
    const next = lakeById(id)
    if (next.id === lakeId) return
    map.go(next)
    setLakeId(next.id)
    setBuoyId(defaultBuoy(next))
  }
  const goLakeRef = React.useRef(goLake)
  React.useLayoutEffect(() => { goLakeRef.current = goLake })

  // Restore from the URL once after hydration, then keep the URL in step (never before the read,
  // or the defaults would overwrite a shared link).
  const [restored, setRestored] = React.useState(false)
  React.useEffect(() => {
    const u = readUrl()
    if (u.lake !== first.id) map.go(lakeById(u.lake))
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    setLakeId(u.lake)
    setBuoyId(u.buoy)
    setHour(u.hour)
    setRestored(true)
  }, [map, first.id])
  React.useEffect(() => {
    if (!restored) return
    window.history.replaceState(null, '', `?${new URLSearchParams({ lake: lakeId, buoy: buoy.id, hour: String(hour) })}`)
  }, [restored, lakeId, buoy.id, hour])

  // Replay the day, an hour every half second.
  React.useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setHour((h) => {
      if (h >= LATEST) { setPlaying(false); return LATEST }
      return h + 1
    }), 480)
    return () => window.clearInterval(id)
  }, [playing])

  // N for a field note, 1–4 for the lakes (in the switcher's order), anywhere outside a text field.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest('input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]')) return
      const n = Number(e.key)
      if (n >= 1 && n <= RANKED.length) { e.preventDefault(); goLakeRef.current(RANKED[n - 1].lake.id); return }
      if (e.key.toLowerCase() !== 'n') return
      e.preventDefault()
      setNoteOpen(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const scrub = (h: number) => { setPlaying(false); setHour(h) }
  const currentRank = RANKED.find((s) => s.lake.id === lakeId)!
  const series = readingsFor(lake, buoy)
  const status = buoyStatus(buoy, series[hour])

  const groups: CommandGroup[] = [
    {
      heading: 'Lakes',
      items: RANKED.map((s) => ({ id: s.lake.id, label: s.lake.name, hint: lakeSummary(s), icon: <Waves />, keywords: [s.lake.region], onSelect: () => goLake(s.lake.id) })),
    },
    {
      heading: `Buoys on ${lake.name}`,
      items: lake.buoys.map((b) => ({ id: b.id, label: b.name, hint: statusText(buoyStatus(b, readingsFor(lake, b)[hour])), onSelect: () => setBuoyId(b.id) })),
    },
    {
      heading: 'Actions',
      items: [
        { id: 'note', label: 'Log a field note', icon: <FileText />, shortcut: 'N', onSelect: () => setNoteOpen(true) },
        { id: 'fix', label: `Request maintenance for ${buoy.name}`, icon: <Wrench />, onSelect: () => setFixOpen(true) },
        { id: 'latest', label: 'Back to the latest reading', onSelect: () => scrub(LATEST) },
        { id: 'play', label: 'Replay yesterday', icon: <Play />, onSelect: () => { setHour(0); setPlaying(true) } },
      ],
    },
  ]

  return (
    <>
      {geo?.wide && <Backdrop scene={scene} label={chartLabel(lake)} className="fixed inset-0" />}

      <div className="tarn-shell relative z-10 grid min-h-dvh gap-3 p-3 sm:p-4">
        <header className="flex flex-wrap items-center gap-3 [grid-area:head]">
          {/* Wordmark, then one switcher: it shows the lake you're on and grows into the list of all four. */}
          <div className="flex min-w-0 items-center gap-3">
            <p className="text-[17px] font-semibold tracking-[-0.01em]">Tarn</p>
            <span aria-hidden="true" className="h-5 w-px bg-[#14232d]/15" />
            <Menu
              aria-label={`Lake: ${lake.name}. Change lake`}
              align="start"
              className="min-w-0 !px-4"
              menuClassName="w-[min(320px,calc(100vw-24px))]"
              items={[
                { type: 'label', label: 'Lakes, most urgent first' },
                ...RANKED.map((s, i) => ({
                  label: s.lake.name,
                  description: capitalise(lakeSummary(s)),
                  icon: <Dot status={s.worst.status} />,
                  checked: s.lake.id === lakeId,
                  shortcut: String(i + 1),
                  onSelect: () => goLake(s.lake.id),
                })),
              ]}
            >
              <Dot status={currentRank.worst.status} />
              <span className="truncate font-semibold">{lake.name}</span>
              <ChevronDown aria-hidden="true" className="!size-4 shrink-0 opacity-60" />
            </Menu>
          </div>

          {/* The one alert surface: it stays compact while anything needs attention, and opens for detail. */}
          <div className="mx-auto w-[min(380px,100%)] max-[1099px]:order-last">
            <Island
              label="Lake alerts"
              leading={<span className="flex items-center gap-2 pl-1"><span className={`size-2 rounded-full ${ALERTS.length ? 'bg-[#f2b84b]' : 'bg-[#5fd38a]'}`} />{ALERTS.length ? 'Bloom watch' : 'All clear'}</span>}
              trailing={<span className="pr-1 font-medium text-white/75">{ALERTS.length ? `${ALERTS.length} ${ALERTS.length > 1 ? 'lakes' : 'lake'}` : `to ${hourLabel(LATEST)}`}</span>}
              minimal={<span className={`size-2 rounded-full ${ALERTS.length ? 'bg-[#f2b84b]' : 'bg-[#5fd38a]'}`} />}
              defaultPresentation="compact"
              alert={ALERTS.map((a) => a.lake.id).join()}
              alertLabel={ALERTS.map((a) => `Bloom watch on ${a.lake.name}`).join('. ')}
              expandedWidth={380}
              expanded={
                <ul className="grid gap-2 pb-4 text-[14px] leading-snug">
                  {ALERTS.map((a) => (
                    <li key={a.lake.id}>
                      <button type="button" onClick={() => goLake(a.lake.id)} className="w-full rounded-xl px-2 py-1.5 text-left hover:bg-white/10">
                        <span className="font-semibold">{a.lake.name}</span>
                        <span className="block text-white/75">{list(a.watching.map((w) => w.buoy.name))} above 14 µg/L chlorophyll since {hourLabel(Math.min(...a.watching.map((w) => w.since)))}</span>
                      </button>
                    </li>
                  ))}
                  <li className="px-2 text-[13px] text-white/60">Readings to {hourLabel(LATEST)} yesterday</li>
                </ul>
              }
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="max-sm:hidden"><HowItsBuilt /></div>
            <Button ref={searchRef} variant="frosted" size="sm" className="min-h-11" onClick={() => setPaletteOpen(true)} aria-label="Jump to a lake, buoy or action">
              <Search aria-hidden="true" className="size-4" />
              <span aria-hidden="true" className="max-sm:hidden">Jump to</span>
              <kbd aria-hidden="true" className="rounded bg-black/[0.06] px-1.5 font-sans text-xs text-[#4a5864] max-sm:hidden">⌘K</kbd>
            </Button>
            <Button ref={noteRef} variant="frosted" size="sm" className="min-h-11" onClick={() => setNoteOpen(true)} aria-label="Field note (N)">
              <FileText aria-hidden="true" className="size-4" /><span aria-hidden="true" className="max-sm:hidden">Field note</span>
            </Button>
          </div>
        </header>

        {/* The chart: lake name, buoys on their contours, and the hour scrubber. */}
        <section ref={sectionRef} aria-label={`Map of ${lake.name}`} className="relative flex min-h-[58vh] flex-col justify-between gap-3 [grid-area:map] min-[1100px]:min-h-0">
          {geo && !geo.wide && <Backdrop scene={scene} label={chartLabel(lake)} className="absolute inset-0 overflow-hidden rounded-[22px]" />}
          <div className="pointer-events-none relative max-w-[24rem] max-[1099px]:p-4">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(30px,3.2vw,44px)] font-semibold leading-none tracking-[-0.015em] text-[#14232d]">{lake.name}</h1>
            <p className="mt-1.5 text-[13px] text-[#2b4350]">{lake.region} · {lake.elevation.toLocaleString('en-GB')} m up · {lake.maxDepth} m deep · {lake.area} km²</p>
          </div>

          {geo && <BuoyMarkers lake={lake} hour={hour} selected={buoy.id} onSelect={setBuoyId} box={geo.box} off={geo.off} />}

          <Surface material={PANEL} radius={20} className="relative z-30 flex items-center gap-3 px-3 py-2.5 sm:gap-4 sm:px-4 max-[1099px]:m-2">
            <Button variant="dark" size="icon" className="size-11 shrink-0" aria-label={playing ? 'Pause the replay' : 'Replay yesterday'} onClick={() => { if (!playing && hour >= LATEST) setHour(0); setPlaying((p) => !p) }}>
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            </Button>
            <div className="w-[4.5rem] shrink-0">
              <p className="text-[12px] text-[#4a5864]">{hour === LATEST ? 'Latest' : 'Showing'}</p>
              <p className="text-[17px] font-semibold tabular-nums">{hourLabel(hour)}</p>
            </div>
            <Slider
              className="min-w-0 flex-1"
              aria-label="Hour of yesterday"
              min={0}
              max={LATEST}
              step={1}
              value={[hour]}
              onValueChange={([v]) => scrub(v)}
              formatValue={(v) => hourLabel(v)}
              marks={[{ value: 0, label: '00' }, { value: 6, label: '06' }, { value: 12, label: '12' }, { value: 18, label: '18' }, { value: 23, label: '23' }]}
            />
            {hour !== LATEST && (
              <Button variant="clear" size="sm" className="min-h-11 shrink-0 max-sm:hidden" onClick={() => scrub(LATEST)}>Back to latest</Button>
            )}
          </Surface>
        </section>

        {/* Readings for one buoy. */}
        <Card material={PANEL} radius={24} aria-label={`Readings from ${buoy.name}`} className="relative z-30 flex min-w-0 flex-col [grid-area:panel] min-[1100px]:overflow-y-auto">
          <div className="p-2">
            <Tabs
              aria-label="Buoy"
              size="sm"
              fill
              value={buoy.id}
              onValueChange={setBuoyId}
              options={lake.buoys.map((b) => {
                const s = buoyStatus(b, readingsFor(lake, b)[hour])
                return { value: b.id, label: <><span className="inline-flex max-sm:hidden"><Dot status={s} /></span>{b.name}<span className="sr-only">, {statusText(s)}</span></> }
              })}
            />
          </div>

          <div className="px-5 pb-1 pt-2">
            <h2 className="text-[17px] font-semibold">{buoy.name}</h2>
            <p className="text-[13px] text-[#4a5864]">{Math.round(buoy.depth * lake.maxDepth)} m of water · sensor 1.5 m down</p>
            <p className="mt-2 text-[14px]">{statusSentence(status, hour)}</p>
          </div>

          <ul className="flex-1 divide-y divide-[#14232d]/[0.08] px-5">
            {METRICS.map((m) => {
              const r = series[hour]
              const prev = hour > 0 ? series[hour - 1] : null
              const v = r ? r[m.key] : null
              const d = r && prev ? Math.round((r[m.key] - prev[m.key]) * 10) / 10 : null
              const watching = status.level === 'watch' && status.metric === m.key
              return (
                <li key={m.key} className="py-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[14px] font-medium">{m.label}</span>
                    <span className="tabular-nums">
                      <span className={`text-[22px] font-semibold tracking-[-0.01em] ${watching ? 'text-[#8a5a00]' : ''}`}>{v === null ? '—' : fmt(v)}</span>
                      <span className="ml-1 text-[13px] text-[#4a5864]">{m.unit}</span>
                    </span>
                  </div>
                  <p className="mb-1 text-[12px] tabular-nums text-[#4a5864]">
                    {v === null ? 'No reading this hour' : d === null ? 'First reading of the day' : d === 0 ? `Unchanged since ${hourLabel(hour - 1)}` : `${d > 0 ? 'Up' : 'Down'} ${fmt(Math.abs(d))} since ${hourLabel(hour - 1)}`}
                    {m.watch && <span className="float-right">{m.watch.label}</span>}
                  </p>
                  <MetricChart metric={m} series={series} hour={hour} onScrub={scrub} />
                </li>
              )
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#14232d]/10 px-5 py-3">
            <BloomAlerts key={buoy.id} buoy={buoy} />
            <Button ref={fixRef} variant="clear" size="sm" className="min-h-11" onClick={() => setFixOpen(true)}><Wrench aria-hidden="true" className="size-4" /> Request maintenance</Button>
          </div>
        </Card>

        <footer className="flex items-center justify-between gap-3 px-1 pb-2 text-[13px] text-[#4a5864] sm:hidden">
          An example built with Glass UI
          <HowItsBuilt />
        </footer>
      </div>

      <Announcer lake={lake} buoy={buoy} hour={hour} />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} groups={groups} originRef={searchRef} placeholder="Jump to a lake, buoy or action" />
      <FieldNote open={noteOpen} onOpenChange={setNoteOpen} originRef={noteRef} lake={lake} buoy={buoy} hour={hour} />
      <Maintenance key={buoy.id} open={fixOpen} onOpenChange={setFixOpen} originRef={fixRef} lake={lake} buoy={buoy} />
      <Toaster position="bottom-left" />
    </>
  )
}

// ---------- about this example ----------

const PARTS: [string, string, string][] = [
  ['Backdrop', 'backdrop', 'The depth chart is a custom scene; every glass surface bends it, and it morphs between lakes.'],
  ['Menu', 'menu', 'The lake switcher: the button grows into the list.'],
  ['Island', 'island', 'Alerts. Stays compact while anything needs attention.'],
  ['Tabs', 'tabs', 'Picks the buoy.'],
  ['Card and Surface', 'card', 'The readings panel, the scrubber and the buoy markers.'],
  ['Slider', 'slider', 'Scrubs through yesterday, hour by hour.'],
  ['Command Palette', 'command-palette', '⌘K: lakes, buoys and actions.'],
  ['Dialog, Select, Checkbox', 'dialog', 'The field note and the maintenance request, each poured from its button.'],
  ['Switch, Button, Toast', 'toast', 'Notifications, the async request and the confirmations.'],
]

function HowItsBuilt() {
  return (
    <Popover>
      <PopoverTrigger {...{ asChild: true }}>
        <Button variant="frosted" size="sm" className="min-h-11" aria-label="How this example is built">
          <Info aria-hidden="true" className="size-4" /><span aria-hidden="true" className="max-lg:hidden">How it&apos;s built</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(380px,calc(100vw-24px))] p-5">
        <p className="text-[15px] font-semibold">An example built with Glass UI</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[#4a5864]">Tarn watches sensor buoys on four (made-up) alpine lakes. Everything you can touch is a Glass UI component, installed with the shadcn CLI; the readings charts are plain SVG.</p>
        <ul className="mt-3 grid gap-2 text-[13px] leading-snug">
          {PARTS.map(([name, slug, what]) => (
            <li key={name}><Link href={`/docs/${slug}`} className="font-semibold text-[#245a7b] underline-offset-4 hover:underline">{name}</Link> <span className="text-[#4a5864]">{what}</span></li>
          ))}
        </ul>
        <Link href="/" className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-[#14232d] underline-offset-4 hover:underline"><ArrowLeft aria-hidden="true" className="size-4" /> Back to Glass UI</Link>
      </PopoverContent>
    </Popover>
  )
}

const capitalise = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const chartLabel = (lake: Lake) => `Depth chart of ${lake.name}, ${lake.maxDepth} m at its deepest`

// ---------- status language ----------

function statusWord(s: Status) {
  return s.level === 'ok' ? 'Normal' : s.level === 'offline' ? 'Offline' : s.text
}
function statusText(s: Status) {
  if (s.level === 'ok') return 'normal'
  if (s.level === 'offline') return `no data after ${hourLabel(s.since)}`
  return `${s.text.toLowerCase()}, ${fmt(s.value)} ${METRICS.find((m) => m.key === s.metric)!.unit}`
}
function statusSentence(s: Status, hour: number) {
  if (s.level === 'ok') return `All four readings in their normal range at ${hourLabel(hour)}.`
  if (s.level === 'offline') return `No data since ${hourLabel(s.since)}. It may need a new battery or a visit.`
  const m = METRICS.find((x) => x.key === s.metric)!
  return `${s.text}: ${m.label.toLowerCase()} is ${fmt(s.value)} ${m.unit} at ${hourLabel(hour)}.`
}
function lakeSummary(s: ReturnType<typeof lakeStatus>) {
  if (s.watching.length) return `${statusWord(s.watching[0].status).toLowerCase()} at ${s.watching.length} of ${s.buoys.length} buoys`
  if (s.offline.length) return `${s.offline.length} buoy offline`
  return 'all buoys normal'
}

/** A small status dot; the words travel with it (visibly or for screen readers). */
function Dot({ status }: { status: Status }) {
  const c = status.level === 'watch' ? 'bg-[#d9921f]' : status.level === 'offline' ? 'bg-[#8a959c]' : 'bg-[#2f8f6f]'
  return <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${c}`} />
}

/** Screen readers hear the selected buoy's state when the hour or buoy changes. */
function Announcer({ lake, buoy, hour }: { lake: Lake; buoy: Buoy; hour: number }) {
  const [text, setText] = React.useState('')
  React.useEffect(() => {
    const id = window.setTimeout(() => {
      const r = readingsFor(lake, buoy)[hour]
      setText(`${hourLabel(hour)}, ${buoy.name} on ${lake.name}: ${r ? `${statusText(buoyStatus(buoy, r))}. Temperature ${fmt(r.temp)} degrees, oxygen ${fmt(r.oxygen)}, clarity ${fmt(r.secchi)} metres, chlorophyll ${fmt(r.chlorophyll)}.` : 'no reading.'}`)
    }, 500)
    return () => window.clearTimeout(id)
  }, [lake, buoy, hour])
  return <p aria-live="polite" className="sr-only">{text}</p>
}

function BuoyMarkers({ lake, hour, selected, onSelect, box, off }: { lake: Lake; hour: number; selected: string; onSelect: (id: string) => void; box: Box; off: { x: number; y: number } }) {
  const fr = frameFor(box)
  const shape = shapeOf(lake)
  return (
    <ul key={lake.id} aria-label={`Buoys on ${lake.name}`} className="contents">
      {lake.buoys.map((b, i) => {
        const p = contourPoint(fr, shape, b.theta, b.depth)
        const s = buoyStatus(b, readingsFor(lake, b)[hour])
        const on = b.id === selected
        return (
          <li key={b.id} className="tarn-buoy absolute z-20 -translate-x-1/2 -translate-y-1/2" style={{ left: p.x - off.x, top: p.y - off.y, animationDelay: `${520 + i * 60}ms` }}>
            <Surface
              asChild
              interactive
              radius="pill"
              material={on ? { base: 'dark', tint: [0.08, 0.14, 0.18, 0.9] } : { base: 'frosted', tint: [1, 1, 1, 0.8], frost: 6 }}
              className={`flex min-h-11 items-center gap-2 whitespace-nowrap px-3.5 text-[13px] font-semibold transition-colors duration-300 ${on ? 'text-white' : 'text-[#14232d]'}`}
            >
              <button type="button" aria-pressed={on} aria-label={`${b.name}: ${statusText(s)}`} onClick={() => onSelect(b.id)}>
                <Dot status={s} />
                {b.name}
              </button>
            </Surface>
          </li>
        )
      })}
    </ul>
  )
}

function BloomAlerts({ buoy }: { buoy: Buoy }) {
  const [on, setOn] = React.useState(true)
  const id = React.useId()
  return (
    <div className="flex items-center gap-3">
      <Switch id={id} checked={on} onCheckedChange={(v) => { setOn(v); toast(v ? `You'll be notified about ${buoy.name}` : `Notifications off for ${buoy.name}`) }} />
      <label htmlFor={id} className="text-[14px]">Notify me about this buoy</label>
    </div>
  )
}

// ---------- actions ----------

const OBSERVATIONS = [
  { value: 'algae', label: 'Algae or scum' },
  { value: 'ice', label: 'Ice cover' },
  { value: 'wildlife', label: 'Wildlife' },
  { value: 'damage', label: 'Buoy damage' },
]

type DialogProps = { open: boolean; onOpenChange: (v: boolean) => void; originRef: React.RefObject<HTMLElement | null>; lake: Lake; buoy: Buoy }

function FieldNote({ open, onOpenChange, originRef, lake, buoy, hour }: DialogProps & { hour: number }) {
  const [text, setText] = React.useState('')
  const [kind, setKind] = React.useState('algae')
  const [attach, setAttach] = React.useState(true)
  const [tried, setTried] = React.useState(false)
  const id = React.useId()
  const empty = text.trim() === ''
  const save = () => {
    if (empty) { setTried(true); return }
    onOpenChange(false)
    toast('Field note saved', { type: 'success', description: `${OBSERVATIONS.find((o) => o.value === kind)?.label} at ${buoy.name}, ${lake.name}${attach ? `, with the ${hourLabel(hour)} readings` : ''}.` })
    setText('')
    setTried(false)
  }
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setTried(false) }}>
      <DialogContent originRef={originRef} className="w-[min(480px,calc(100vw-24px))]">
        <DialogHeader>
          <DialogTitle>Field note</DialogTitle>
          <DialogDescription>{buoy.name}, {lake.name} · observed at {hourLabel(hour)} yesterday</DialogDescription>
        </DialogHeader>
        <form className="mt-5 grid gap-4" onSubmit={(e) => { e.preventDefault(); save() }}>
          <Select label="What did you see?" options={OBSERVATIONS} value={kind} onValueChange={setKind} />
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-note`} className="text-[14px] font-medium">Note</label>
            <textarea
              id={`${id}-note`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              aria-invalid={tried && empty}
              aria-describedby={`${id}-hint`}
              placeholder="Where on the lake, how much, anything unusual"
              className="tarn-field resize-y rounded-2xl px-3.5 py-3 text-[15px] leading-relaxed"
            />
            <p id={`${id}-hint`} className={`text-[13px] ${tried && empty ? 'font-medium text-[#a32a1e]' : 'text-[#4a5864]'}`}>
              {tried && empty ? 'Write a few words before saving, so the note makes sense later.' : 'Saved with the buoy and the hour above.'}
            </p>
          </div>
          <label className="flex min-h-11 items-center gap-3 text-[15px]">
            <Checkbox checked={attach} onCheckedChange={(v) => setAttach(v === true)} />
            Attach the {hourLabel(hour)} readings
          </label>
          <DialogFooter className="mt-2">
            <Button type="button" variant="clear" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="tinted" tint="#2f6f96">Save note</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const REASONS = [
  { value: 'fouled', label: 'Sensor fouled or dirty' },
  { value: 'damage', label: 'Damaged or adrift' },
  { value: 'power', label: 'Battery or no data' },
]

function Maintenance({ open, onOpenChange, originRef, lake, buoy }: DialogProps) {
  const [reason, setReason] = React.useState(buoy.lastHour !== undefined ? 'power' : 'fouled')
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent originRef={originRef} className="w-[min(460px,calc(100vw-24px))]">
        <DialogHeader>
          <DialogTitle>Request maintenance</DialogTitle>
          <DialogDescription>{buoy.name}, {lake.name}. The field team picks requests up on their next run.</DialogDescription>
        </DialogHeader>
        <div className="mt-5">
          <Select label="What's wrong?" options={REASONS} value={reason} onValueChange={setReason} />
        </div>
        <DialogFooter className="mt-6">
          <Button variant="clear" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            variant="tinted"
            tint="#2f6f96"
            onAction={async () => {
              await new Promise((r) => setTimeout(r, 900))
              onOpenChange(false)
              toast('Maintenance requested', { type: 'success', description: `${REASONS.find((r) => r.value === reason)?.label} at ${buoy.name}. It's on tomorrow's run sheet for ${lake.region}.` })
            }}
            pendingLabel="Sending…"
            successLabel="Requested"
          >
            Send request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
