'use client'
import * as React from 'react'
import {
  GlassSurface, GlassCard, LiquidSlider, SegmentedControl, BeadSwitch, LiquidRing, LiquidProgress, LensPicker,
  CommandPalette, toast, PourDialog, PourDialogTrigger, PourDialogContent, PourDialogHeader, PourDialogTitle,
  PourDialogDescription, PourDialogFooter, PourDialogClose, type SceneName,
} from '@/registry/meniscus'
import { cn } from '@/registry/meniscus/lib/utils'
import { Ambience, type SoundId } from './ambience'

type Mode = 'focus' | 'short' | 'long'
type Task = { id: string; text: string; done: boolean }
type Settings = { focus: number; short: number; long: number; autoStart: boolean; sound: boolean; goal: number }
type Saved = { settings: Settings; tasks: Task[]; sessions: number; day: string; levels: Record<SoundId, number>; scene: SceneName }

const KEY = 'still:v1'
const today = () => new Date().toISOString().slice(0, 10)
const DEFAULTS: Saved = {
  settings: { focus: 25, short: 5, long: 15, autoStart: false, sound: true, goal: 4 },
  tasks: [
    { id: 't1', text: 'Outline the launch post', done: true },
    { id: 't2', text: 'Review the slider motion', done: false },
    { id: 't3', text: 'Reply to design feedback', done: false },
  ],
  sessions: 1,
  day: today(),
  levels: { rain: 55, cafe: 20, waves: 0, fire: 10 },
  scene: 'sky',
}

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULTS
    const s = { ...DEFAULTS, ...JSON.parse(raw) } as Saved
    if (s.day !== today()) { s.day = today(); s.sessions = 0 }
    return s
  } catch { return DEFAULTS }
}

const MODE_LABEL: Record<Mode, string> = { focus: 'Focus', short: 'Short break', long: 'Long break' }
const SCENE_LABEL: Record<string, string> = { sky: 'Morning sky', lake: 'Lake', rain: 'Rain on a window' }
const SOUNDS: { id: SoundId; label: string; icon: React.ReactNode }[] = [
  { id: 'rain', label: 'Rain', icon: <path d="M7 15l-1 3M12 15l-1 3M17 15l-1 3M6 12a4 4 0 0 1 .5-8 5 5 0 0 1 9.6 1.5A3.5 3.5 0 0 1 17.5 12z" /> },
  { id: 'cafe', label: 'Café', icon: <path d="M4 9h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3" /> },
  { id: 'waves', label: 'Waves', icon: <path d="M3 9c2 0 2-2 4.5-2S10 9 12 9s2-2 4.5-2S19 9 21 9M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2S19 15 21 15" /> },
  { id: 'fire', label: 'Fire', icon: <path d="M12 21a6 6 0 0 0 6-6c0-4-3-5-3-9-2 1-4 3-4 6-1-1-1.5-2-1.5-3C7 10.5 6 12.5 6 15a6 6 0 0 0 6 6z" /> },
]

function Icon({ children, className }: { children: React.ReactNode; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>
}

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export type StillAppProps = {
  scene?: SceneName
  onSceneChange?: (s: SceneName) => void
  className?: string
  /** Register ⌘K globally (only one instance on a page should). */
  hotkey?: boolean
}

export function StillApp({ scene: sceneProp, onSceneChange, className, hotkey = true }: StillAppProps) {
  const [data, setData] = React.useState<Saved>(DEFAULTS)
  const [loaded, setLoaded] = React.useState(false)
  const [mode, setMode] = React.useState<Mode>('focus')
  const [running, setRunning] = React.useState(false)
  const [remaining, setRemaining] = React.useState(DEFAULTS.settings.focus * 60)
  const [palette, setPalette] = React.useState(false)
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [draft, setDraft] = React.useState('')
  const endAt = React.useRef<number | null>(null)
  const audio = React.useRef<Ambience | null>(null)
  const kbdRef = React.useRef<HTMLButtonElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const { settings, tasks, sessions, levels } = data
  const scene = sceneProp ?? data.scene

  React.useEffect(() => {
    const d = load()
    setData(d)
    setRemaining(d.settings.focus * 60)
    setLoaded(true)
  }, [])
  React.useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(data)) }, [data, loaded])
  React.useEffect(() => () => audio.current?.dispose(), [])

  const total = (m: Mode) => (m === 'focus' ? settings.focus : m === 'short' ? settings.short : settings.long) * 60
  const ensureAudio = () => {
    if (!audio.current) {
      audio.current = new Ambience()
      for (const s of SOUNDS) audio.current.setLevel(s.id, levels[s.id])
      audio.current.setEnabled(settings.sound)
    }
    audio.current.resume()
  }

  const switchMode = React.useCallback((m: Mode, autoRun = false) => {
    setMode(m)
    const secs = (m === 'focus' ? settings.focus : m === 'short' ? settings.short : settings.long) * 60
    setRemaining(secs)
    if (autoRun) { endAt.current = Date.now() + secs * 1000; setRunning(true) }
    else { endAt.current = null; setRunning(false) }
  }, [settings])

  // Ticking clock.
  React.useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.round(((endAt.current ?? Date.now()) - Date.now()) / 1000))
      setRemaining(left)
      if (left <= 0) {
        window.clearInterval(id)
        audio.current?.chime()
        if (mode === 'focus') {
          const n = sessions + 1
          setData((d) => ({ ...d, sessions: d.sessions + 1 }))
          const next: Mode = n % 4 === 0 ? 'long' : 'short'
          toast('Focus session complete', { description: `Nice work. Time for a ${next === 'long' ? `${settings.long}` : `${settings.short}`}-minute break.` })
          switchMode(next, settings.autoStart)
        } else {
          toast('Break over', { description: 'Ready for the next focus session?', action: { label: 'Start', onClick: () => switchMode('focus', true) } })
          switchMode('focus', settings.autoStart)
        }
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [running, mode, sessions, settings, switchMode])

  const start = () => {
    ensureAudio()
    endAt.current = Date.now() + remaining * 1000
    setRunning(true)
  }
  const pause = () => { setRunning(false); endAt.current = null }
  const toggle = () => (running ? pause() : start())
  const reset = () => switchMode(mode)

  const setLevel = (id: SoundId, v: number) => {
    ensureAudio()
    audio.current?.setLevel(id, v)
    setData((d) => ({ ...d, levels: { ...d.levels, [id]: v } }))
  }
  const setSettings = (p: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...p } }))
    if (p.sound !== undefined) { if (p.sound) ensureAudio(); audio.current?.setEnabled(p.sound) }
  }
  React.useEffect(() => { if (!running) setRemaining(total(mode)) }, [settings.focus, settings.short, settings.long]) // eslint-disable-line react-hooks/exhaustive-deps

  const setScene = (s: SceneName) => { setData((d) => ({ ...d, scene: s })); onSceneChange?.(s) }
  const addTask = (text: string) => {
    const t = text.trim()
    if (!t) return
    setData((d) => ({ ...d, tasks: [...d.tasks, { id: `t${Date.now()}`, text: t, done: false }] }))
    toast('Task added', { description: t })
  }
  const toggleTask = (id: string) => setData((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }))
  const removeDone = () => setData((d) => ({ ...d, tasks: d.tasks.filter((t) => !t.done) }))

  const pct = 100 * (1 - remaining / Math.max(1, total(mode)))
  const done = tasks.filter((t) => t.done).length

  return (
    <div className={cn('grid w-full gap-4 md:grid-cols-[1.05fr_1fr]', className)} data-still="">
      {/* Timer */}
      <GlassCard className="flex flex-col items-center gap-5 p-5 sm:p-6" aria-label="Timer">
        <div className="flex w-full items-center justify-between gap-3">
          <p className="font-display text-xl font-semibold tracking-tight">Still</p>
          <SegmentedControl
            size="sm"
            aria-label="Scene"
            value={scene}
            onValueChange={(v) => setScene(v as SceneName)}
            options={[{ value: 'sky', label: 'Sky' }, { value: 'lake', label: 'Lake' }, { value: 'rain', label: 'Rain' }]}
          />
        </div>
        <SegmentedControl
          fill
          aria-label="Session type"
          value={mode}
          onValueChange={(v) => switchMode(v as Mode)}
          options={[{ value: 'focus', label: 'Focus' }, { value: 'short', label: 'Short break' }, { value: 'long', label: 'Long break' }]}
        />
        <LiquidRing value={pct} aria-label={`${MODE_LABEL[mode]} progress`} valueText={`${fmt(remaining)} left`} size={232}>
          <p className="font-display text-[52px] font-medium leading-none tracking-tight tabular-nums" aria-live="off">{fmt(remaining)}</p>
          <p className="mt-2 text-sm text-[var(--mn-ink-muted,#4a5864)]">{mode === 'focus' ? `Session ${Math.min(sessions + 1, 99)} · goal ${settings.goal}` : MODE_LABEL[mode]}</p>
        </LiquidRing>
        <div className="flex items-center gap-2">
          <GlassSurface asChild interactive radius="pill" material={{ base: 'tinted', tint: [0.18, 0.43, 0.59, 0.88] }} className="min-w-32 px-6 py-3 text-[15px] font-semibold text-white">
            <button type="button" onClick={toggle} aria-label={running ? 'Pause timer' : 'Start timer'}>{running ? 'Pause' : remaining < total(mode) ? 'Resume' : 'Start'}</button>
          </GlassSurface>
          <GlassSurface asChild interactive radius="pill" className="px-5 py-3 text-[15px] font-medium">
            <button type="button" onClick={reset}>Reset</button>
          </GlassSurface>
          <PourDialog open={settingsOpen} onOpenChange={setSettingsOpen}>
            <GlassSurface asChild interactive radius="pill" className="grid size-12 place-items-center">
              <PourDialogTrigger aria-label="Timer settings">
                <Icon><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></Icon>
              </PourDialogTrigger>
            </GlassSurface>
            <PourDialogContent className="w-[min(520px,calc(100vw-32px))]">
              <PourDialogHeader>
                <PourDialogTitle>Timer settings</PourDialogTitle>
                <PourDialogDescription>Changes apply to the next session.</PourDialogDescription>
              </PourDialogHeader>
              <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-5">
                <div className="row-span-3 grid justify-items-center gap-2">
                  <LensPicker aria-label="Focus length in minutes" values={[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90]} value={settings.focus} onValueChange={(v) => setSettings({ focus: Number(v) })} width={104} rowHeight={38} plate="#f2f5f7" />
                  <span className="text-xs font-medium text-slate-2">Focus, min</span>
                </div>
                <label className="grid gap-1 text-sm font-medium">Short break · {settings.short} min
                  <LiquidSlider aria-label="Short break minutes" min={1} max={15} value={[settings.short]} onValueChange={([v]) => setSettings({ short: v })} />
                </label>
                <label className="grid gap-1 text-sm font-medium">Long break · {settings.long} min
                  <LiquidSlider aria-label="Long break minutes" min={5} max={30} value={[settings.long]} onValueChange={([v]) => setSettings({ long: v })} />
                </label>
                <div className="grid gap-3">
                  <label className="flex items-center justify-between gap-4 text-sm font-medium">Start the next session automatically
                    <BeadSwitch checked={settings.autoStart} onCheckedChange={(v) => setSettings({ autoStart: v })} />
                  </label>
                </div>
              </div>
              <PourDialogFooter>
                <GlassSurface asChild interactive radius="pill" material={{ base: 'tinted', tint: [0.12, 0.16, 0.2, 0.9] }} className="px-5 py-2.5 text-sm font-semibold text-white">
                  <PourDialogClose>Done</PourDialogClose>
                </GlassSurface>
              </PourDialogFooter>
            </PourDialogContent>
          </PourDialog>
        </div>
        <button ref={kbdRef} type="button" onClick={() => setPalette(true)} className="hidden rounded-full px-3 [@media(hover:hover)]:inline-block py-1.5 text-[13px] text-[var(--mn-ink-muted,#4a5864)] hover:bg-[rgb(255_255_255/0.35)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]">
          Press <kbd className="rounded bg-[rgb(31_42_51/0.08)] px-1.5 py-0.5 font-sans text-xs">⌘K</kbd> for commands
        </button>
      </GlassCard>

      <div className="grid content-start gap-4">
        {/* Sound mix */}
        <GlassCard className="grid gap-3 p-5" aria-labelledby="still-mix">
          <div className="flex items-center justify-between">
            <h2 id="still-mix" className="font-display text-base font-semibold tracking-tight">Sound mix</h2>
            <label className="flex items-center gap-3 text-sm text-[var(--mn-ink-muted,#4a5864)]">
              <span>Sound {settings.sound ? 'on' : 'off'}</span>
              <BeadSwitch aria-label="Sound" checked={settings.sound} onCheckedChange={(v) => setSettings({ sound: v })} />
            </label>
          </div>
          <div className={cn('grid gap-1.5 transition-opacity', !settings.sound && 'opacity-50')}>
            {SOUNDS.map((s) => (
              <div key={s.id} className="grid grid-cols-[22px_56px_1fr] items-center gap-2 text-sm">
                <Icon className="text-[var(--mn-ink-muted,#4a5864)]">{s.icon}</Icon>
                <span>{s.label}</span>
                <LiquidSlider aria-label={`${s.label} volume`} value={[levels[s.id]]} onValueChange={([v]) => setLevel(s.id, v)} formatValue={(v) => `${Math.round(v)}%`} />
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Today */}
        <GlassCard className="grid gap-3 p-5" aria-labelledby="still-today">
          <div className="flex items-center justify-between">
            <h2 id="still-today" className="font-display text-base font-semibold tracking-tight">Today</h2>
            <span className="text-sm tabular-nums text-[var(--mn-ink-muted,#4a5864)]">{sessions} of {settings.goal} sessions</span>
          </div>
          <LiquidProgress value={Math.min(sessions, settings.goal)} max={settings.goal} aria-label="Daily focus goal" valueText={`${sessions} of ${settings.goal} sessions`} />
          <ul className="grid gap-1" aria-label={`Tasks, ${done} of ${tasks.length} done`}>
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-3 rounded-xl px-1 py-1">
                <GlassSurface asChild interactive radius="pill" pad={12} material={t.done ? { base: 'tinted', tint: [0.18, 0.43, 0.59, 0.9] } : { base: 'clear', tint: [1, 1, 1, 0.35] }} className="grid size-6 shrink-0 place-items-center">
                  <button type="button" role="checkbox" aria-checked={t.done} aria-label={t.text} onClick={() => toggleTask(t.id)}>
                    {t.done && <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 6.2 5 8.5l4.5-5" /></svg>}
                  </button>
                </GlassSurface>
                <span className={cn('flex-1 text-[15px]', t.done && 'text-[var(--mn-ink-muted,#4a5864)] line-through decoration-1')}>{t.text}</span>
              </li>
            ))}
          </ul>
          <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); addTask(draft); setDraft('') }}>
            <label htmlFor="still-new-task" className="sr-only">New task</label>
            <input id="still-new-task" ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a task" className="h-10 flex-1 rounded-full bg-[rgb(255_255_255/0.45)] px-4 text-sm outline-none placeholder:text-slate-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]" />
            <GlassSurface asChild interactive radius="pill" className="h-10 px-4 text-sm font-medium"><button type="submit">Add</button></GlassSurface>
          </form>
        </GlassCard>
      </div>

      <CommandPalette
        open={palette}
        onOpenChange={setPalette}
        hotkey={hotkey}
        originRef={kbdRef}
        groups={[
          { heading: 'Timer', items: [
            { id: 'toggle', label: running ? 'Pause timer' : 'Start timer', onSelect: toggle },
            { id: 'reset', label: 'Reset timer', onSelect: reset },
            { id: 'focus', label: 'Switch to focus', onSelect: () => switchMode('focus') },
            { id: 'short', label: 'Take a short break', onSelect: () => switchMode('short') },
            { id: 'long', label: 'Take a long break', onSelect: () => switchMode('long') },
            { id: 'settings', label: 'Open timer settings', onSelect: () => setSettingsOpen(true) },
          ] },
          { heading: 'Scene', items: (['sky', 'lake', 'rain'] as SceneName[]).map((s) => ({ id: `scene-${s}`, label: `Scene: ${SCENE_LABEL[s]}`, onSelect: () => setScene(s) })) },
          { heading: 'Tasks', items: [
            { id: 'add', label: 'Add a task', keywords: ['new', 'todo'], onSelect: () => inputRef.current?.focus() },
            { id: 'clear', label: 'Clear completed tasks', onSelect: removeDone },
          ] },
          { heading: 'Sound', items: [
            { id: 'sound', label: settings.sound ? 'Turn sound off' : 'Turn sound on', onSelect: () => setSettings({ sound: !settings.sound }) },
          ] },
        ]}
      />
    </div>
  )
}
