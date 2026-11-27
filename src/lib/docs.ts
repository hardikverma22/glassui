export const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100').replace(/\/$/, '')

export type Prop = { name: string; type: string; default?: string; description: string }
export type Key = { keys: string; action: string }

export type DocEntry = {
  slug: string
  name: string
  kind: 'foundation' | 'component'
  /** One line: what it is. */
  summary: string
  /** The real problem it solves. */
  problem: string
  builtOn: string
  registry: string
  usage: string
  props: Prop[]
  keyboard?: Key[]
  a11y: string[]
  fallback: string
}

const core = 'glass-core'

export const docs: DocEntry[] = [
  {
    slug: 'glass-surface',
    name: 'Glass Surface',
    kind: 'foundation',
    summary: 'The building block. Turns any element into refracting glass.',
    problem: 'Every component in the kit is an ordinary accessible control with a GlassSurface layered on top. Use it for your own glass pieces: buttons, panels, chips.',
    builtOn: 'A shared WebGL2 renderer, Radix Slot for asChild',
    registry: core,
    usage: `import { GlassSurface } from '@/components/meniscus'

<GlassSurface asChild interactive radius="pill" className="px-6 py-3">
  <button>Start focus</button>
</GlassSurface>`,
    props: [
      { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the glass on your own element (a button, a Next Link) instead of a div.' },
      { name: 'material', type: "'clear' | 'frosted' | 'tinted' | 'dark' | Partial<Material>", default: "'clear'", description: 'What the glass is made of. Pass an object to tune refraction, bevel, magnify, frost, tint, rim, shadow.' },
      { name: 'tint', type: 'string', description: 'Any CSS colour to tint the glass.' },
      { name: 'radius', type: "number | 'pill'", default: '24', description: 'Corner radius in px.' },
      { name: 'interactive', type: 'boolean', default: 'false', description: 'Swell under the pointer and on keyboard focus, squash when pressed. Width and height spring out of phase, so it wobbles like a drop.' },
      { name: 'motion', type: "'snappy' | 'liquid' | 'gentle' | 'viscous'", default: "'liquid'", description: 'Spring preset for the swell.' },
      { name: 'adaptive', type: 'boolean', default: 'false', description: 'Measure what is behind the glass and adjust tint and text colour to keep 4.5:1 contrast. Sets data-ink="dark|light" and --mn-ink.' },
      { name: 'provideBackdrop', type: 'boolean', default: 'false', description: 'Let glass placed on top of this surface bend it (glass on glass).' },
      { name: 'layout', type: "'element' | 'viewport'", default: "'element'", description: 'viewport: the glass can travel anywhere on screen (used by dialogs). Requires shape.' },
      { name: 'shape', type: '(w, h, pad) => Shape | null', description: 'Custom shape in canvas px: a rounded box plus an optional second box melted in (droplets, necks).' },
      { name: 'fallback', type: "'box' | 'none'", description: 'What to paint without WebGL. Defaults to a frosted CSS box unless you pass a custom shape.' },
    ],
    a11y: [
      'The glass canvas is aria-hidden and never focusable or clickable; your element keeps its role, focus and events.',
      'prefers-reduced-motion: springs jump to their end state.',
      'prefers-reduced-transparency, prefers-contrast: more and forced colours switch to a solid surface.',
    ],
    fallback: 'Without WebGL2 the element gets a frosted CSS look (backdrop-filter, tint, inset highlights). Never a blank box.',
  },
  {
    slug: 'glass-backdrop',
    name: 'Glass Backdrop',
    kind: 'foundation',
    summary: 'The scene glass bends: a built-in animated scene, your own canvas drawing, or an image.',
    problem: 'Real refraction needs real pixels behind the glass. GlassBackdrop paints them and shares them with the renderer, so every surface on top bends exactly what you see.',
    builtOn: 'Canvas2D + the shared renderer',
    registry: core,
    usage: `import { GlassBackdrop, GlassSurface } from '@/components/meniscus'

<GlassBackdrop scene="sky" className="grid min-h-[60vh] place-items-center">
  <GlassSurface interactive radius="pill" className="h-16 w-72" />
</GlassBackdrop>`,
    props: [
      { name: 'scene', type: "'sky' | 'lake' | 'rain' | 'stage' | { draw, animated, fps }", default: "'stage'", description: 'A built-in scene or your own draw(ctx, w, h, t) function.' },
      { name: 'src', type: 'string', description: 'An image to show and bend (same-origin or CORS-enabled).' },
      { name: 'paused', type: 'boolean', default: 'false', description: 'Stop animating; the last frame stays.' },
      { name: 'label', type: 'string', description: 'Describe the scene if it carries meaning. Otherwise it is decorative and hidden from screen readers.' },
    ],
    a11y: ['Decorative by default (aria-hidden).', 'Animated scenes stop under prefers-reduced-motion and when off-screen or in a background tab.'],
    fallback: 'The scene is still drawn without WebGL; glass on top falls back to CSS frost.',
  },
  {
    slug: 'glass-bar',
    name: 'Glass Bar',
    kind: 'component',
    summary: 'A navigation bar that stays readable over anything.',
    problem: 'Glass navigation bars become unreadable over busy images. Glass Bar samples what is behind it as you scroll and adjusts its tint and text colour to keep WCAG AA contrast.',
    builtOn: 'nav landmark + GlassSurface (adaptive)',
    registry: 'glass-bar',
    usage: `import { GlassBar, GlassBarLink } from '@/components/meniscus'

<GlassBar hideOnScroll aria-label="Main">
  <GlassBarLink href="/" active>Home</GlassBarLink>
  <GlassBarLink href="/docs">Docs</GlassBarLink>
</GlassBar>`,
    props: [
      { name: 'hideOnScroll', type: 'boolean', default: 'false', description: 'Slide away while scrolling down, return when scrolling up or when anything inside gets focus.' },
      { name: 'position', type: "'fixed' | 'static'", default: "'fixed'", description: 'Float over the page or sit in the flow.' },
      { name: 'aria-label', type: 'string', default: "'Main'", description: 'Name of the navigation landmark.' },
      { name: 'GlassBarLink active', type: 'boolean', description: 'Marks the current page (aria-current="page").' },
    ],
    keyboard: [{ keys: 'Tab', action: 'Moves through links; a hidden bar slides back when it receives focus.' }],
    a11y: ['Rendered as a <nav> landmark.', 'Text colour switches between dark and light ink to keep 4.5:1 contrast over the content behind.'],
    fallback: 'Frosted CSS bar with the same adaptive ink.',
  },
  {
    slug: 'liquid-slider',
    name: 'Liquid Slider',
    kind: 'component',
    summary: 'The fill is liquid with a meniscus that leans as you drag and settles with a wobble.',
    problem: 'Most sliders give flat, weak feedback. Here the fill shows direction and speed, and the glass bead thumb widens into a lens while you hold it, so value changes feel physical.',
    builtOn: 'Radix Slider',
    registry: 'liquid-slider',
    usage: `import { LiquidSlider } from '@/components/meniscus'

<LiquidSlider aria-label="Rain volume" defaultValue={[60]} />`,
    props: [
      { name: 'value / defaultValue', type: 'number[]', description: 'Controlled or uncontrolled value (Radix convention).' },
      { name: 'onValueChange', type: '(v: number[]) => void', description: 'Called while dragging or pressing keys.' },
      { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: 'Range.' },
      { name: 'aria-label', type: 'string', description: 'Accessible name, unless you label it with aria-labelledby.' },
      { name: 'formatValue', type: '(v) => string', description: 'Text announced by screen readers (aria-valuetext) and shown in the bubble.' },
      { name: 'showValue', type: 'boolean', default: 'false', description: 'Show a value bubble while held.' },
      { name: 'color', type: 'string', default: 'var(--lake)', description: 'Fill colour.' },
    ],
    keyboard: [
      { keys: '← → ↑ ↓', action: 'Step down / up' },
      { keys: 'Page Up / Page Down', action: 'Bigger steps' },
      { keys: 'Home / End', action: 'Minimum / maximum' },
    ],
    a11y: ['role="slider" with aria-valuenow/min/max, from Radix.', 'Visible focus ring on the thumb.'],
    fallback: 'Same fill and thumb; the thumb becomes a frosted CSS bead.',
  },
  {
    slug: 'droplet-segmented',
    name: 'Droplet Segmented Control',
    kind: 'component',
    summary: 'Switch views with a droplet that stretches, thins into a neck and snaps.',
    problem: 'Switching views needs clear, immediate feedback about where you are going. The droplet shows the path from the old option to the new one.',
    builtOn: 'Radix Toggle Group (single)',
    registry: 'droplet-segmented',
    usage: `import { DropletSegmented } from '@/components/meniscus'

<DropletSegmented
  aria-label="Range"
  defaultValue="week"
  options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
/>`,
    props: [
      { name: 'options', type: '{ value, label, icon?, disabled? }[]', description: 'The segments.' },
      { name: 'value / defaultValue', type: 'string', description: 'Selected value. Deselecting is not possible.' },
      { name: 'onValueChange', type: '(v: string) => void', description: 'Called with the new value.' },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Height.' },
      { name: 'fill', type: 'boolean', default: 'false', description: 'Stretch to the container with equal segments.' },
    ],
    keyboard: [{ keys: '← →', action: 'Move between options (roving focus)' }, { keys: 'Space / Enter', action: 'Select the focused option' }],
    a11y: ['Each option is a radio in a radio group (Radix).', 'The droplet is decorative (aria-hidden).'],
    fallback: 'A frosted CSS pill slides between options.',
  },
  {
    slug: 'bead-switch',
    name: 'Bead Switch',
    kind: 'component',
    summary: 'A glass bead rolls across and liquid colour fills the track behind it.',
    problem: 'Small switches make their state easy to misread. The filled track and the bead position make on and off unmistakable.',
    builtOn: 'Radix Switch',
    registry: 'bead-switch',
    usage: `import { BeadSwitch } from '@/components/meniscus'

<label className="flex items-center gap-3">
  Auto-start breaks <BeadSwitch defaultChecked />
</label>`,
    props: [
      { name: 'checked / defaultChecked', type: 'boolean', description: 'Controlled or uncontrolled state.' },
      { name: 'onCheckedChange', type: '(v: boolean) => void', description: 'Called when toggled.' },
      { name: 'color', type: 'string', default: 'var(--lake)', description: 'Liquid colour when on.' },
      { name: 'disabled', type: 'boolean', description: 'Disable.' },
    ],
    keyboard: [{ keys: 'Space / Enter', action: 'Toggle' }],
    a11y: ['role="switch" with aria-checked (Radix).', 'Wrap it in a <label> or pass aria-label.'],
    fallback: 'A frosted CSS bead slides with a springy CSS transition.',
  },
  {
    slug: 'merge-toasts',
    name: 'Merge Toasts',
    kind: 'component',
    summary: 'New notifications rise into the stack and merge into one body that counts them.',
    problem: 'Toasts pile up and cover the screen. Here they merge into one stack with a count; open it to see them all.',
    builtOn: 'A small store + ARIA live region',
    registry: 'merge-toasts',
    usage: `import { Toaster, toast } from '@/components/meniscus'

// once, near the root
<Toaster />

// anywhere
toast('Session complete', { description: 'Take five minutes.' })`,
    props: [
      { name: "toast(title, opts)", type: '{ description?, action?: { label, onClick }, duration? }', description: 'Shows a notification and returns its id.' },
      { name: 'toast.dismiss(id?)', type: 'number', description: 'Dismiss one, or all.' },
      { name: 'Toaster label', type: 'string', default: "'Notifications'", description: 'Name of the notifications region.' },
    ],
    keyboard: [{ keys: 'Tab', action: 'Reach the action, the "+N" toggle and the dismiss button' }],
    a11y: ['New messages are announced politely (aria-live="polite").', 'Auto-dismiss pauses while the stack is hovered or focused.', 'Every message stays reachable from the "+N" list.'],
    fallback: 'A frosted CSS card; the merge becomes a crossfade.',
  },
  {
    slug: 'lens-picker',
    name: 'Lens Picker',
    kind: 'component',
    summary: 'A wheel picker where a cylindrical lens magnifies the chosen value.',
    problem: 'Wheel pickers are hard to read on the web. The lens magnifies the selected row, and the drum curves the rest away.',
    builtOn: 'role="spinbutton"',
    registry: 'lens-picker',
    usage: `import { LensPicker } from '@/components/meniscus'

<LensPicker aria-label="Minutes" values={[5, 10, 15, 20, 25, 30]} defaultValue={25} />`,
    props: [
      { name: 'values', type: '(string | number)[]', description: 'The options, in order.' },
      { name: 'value / defaultValue', type: 'string | number', description: 'Selected value.' },
      { name: 'onValueChange', type: '(v) => void', description: 'Called when the wheel settles on a new value.' },
      { name: 'format', type: '(v) => string', description: 'How values are shown and announced.' },
      { name: 'rows / rowHeight / width', type: 'number', default: '5 / 40 / 120', description: 'Size.' },
      { name: 'plate / ink', type: 'string', description: 'Colours of the drum and numbers.' },
    ],
    keyboard: [
      { keys: '↑ / ↓', action: 'Next / previous value' },
      { keys: 'Page Up / Page Down', action: 'Jump 5' },
      { keys: 'Home / End', action: 'First / last' },
    ],
    a11y: ['role="spinbutton" with aria-valuenow and aria-valuetext.', 'Drag, flick, wheel and keyboard all work.'],
    fallback: 'The drum still renders; the lens becomes a frosted CSS band.',
  },
  {
    slug: 'liquid-progress',
    name: 'Liquid Progress',
    kind: 'component',
    summary: 'Liquid climbs a glass tube or ring and sloshes when the value jumps.',
    problem: 'Static progress bars make jumps feel jarring. The liquid eases in and shows change without flashing.',
    builtOn: 'role="progressbar"',
    registry: 'liquid-progress',
    usage: `import { LiquidProgress, LiquidRing } from '@/components/meniscus'

<LiquidProgress value={60} aria-label="Upload" />
<LiquidRing value={40} aria-label="Session" valueText="15 minutes left">15:00</LiquidRing>`,
    props: [
      { name: 'value', type: 'number | null', description: 'Progress from 0 to max. null shows an indeterminate flow.' },
      { name: 'max', type: 'number', default: '100', description: 'Maximum.' },
      { name: 'valueText', type: 'string', description: 'What screen readers announce, e.g. "12 minutes left".' },
      { name: 'size / thickness', type: 'number', default: '220 / 12', description: 'LiquidRing only.' },
      { name: 'color', type: 'string', default: 'var(--lake)', description: 'Liquid colour.' },
    ],
    a11y: ['role="progressbar" with aria-valuenow/min/max and optional aria-valuetext.'],
    fallback: 'Frosted CSS tube or ring; the liquid motion is unchanged.',
  },
  {
    slug: 'command-palette',
    name: 'Command Palette',
    kind: 'component',
    summary: 'Press ⌘K: a bead drops from its origin and spreads into the palette.',
    problem: 'Power users need fast actions. The palette condenses out of the button that opened it, so it is clear where it came from and where it goes.',
    builtOn: 'cmdk + Radix Dialog',
    registry: 'command-palette',
    usage: `import { CommandPalette } from '@/components/meniscus'

const [open, setOpen] = useState(false)
<CommandPalette
  open={open}
  onOpenChange={setOpen}
  groups={[{ heading: 'Timer', items: [{ id: 'start', label: 'Start timer', onSelect: start }] }]}
/>`,
    props: [
      { name: 'open / onOpenChange', type: 'boolean / (v) => void', description: 'Controlled open state.' },
      { name: 'groups', type: '{ heading, items: { id, label, keywords?, hint?, shortcut?, icon?, onSelect }[] }[]', description: 'The commands.' },
      { name: 'hotkey', type: 'boolean', default: 'true', description: 'Toggle with ⌘K / Ctrl+K.' },
      { name: 'originRef', type: 'RefObject<HTMLElement>', description: 'The element it condenses out of.' },
      { name: 'placeholder / emptyText', type: 'string', description: 'Copy.' },
    ],
    keyboard: [
      { keys: '⌘K / Ctrl+K', action: 'Open or close' },
      { keys: '↑ ↓', action: 'Move through results' },
      { keys: 'Enter', action: 'Run the command' },
      { keys: 'Esc', action: 'Close and return focus' },
    ],
    a11y: ['Combobox and listbox semantics from cmdk.', 'Modal dialog with focus trap; focus returns to where it was.'],
    fallback: 'A frosted CSS panel fades in.',
  },
  {
    slug: 'glass-card',
    name: 'Glass Card',
    kind: 'component',
    summary: 'A frosted content surface with a refracting rim and readable text.',
    problem: 'Content on glass is hard to read. Glass Card uses adaptive tint by default, so its text keeps contrast over any background.',
    builtOn: 'GlassSurface (adaptive) + asChild',
    registry: 'glass-card',
    usage: `import { GlassCard, GlassCardTitle, GlassCardDescription } from '@/components/meniscus'

<GlassCard tilt>
  <GlassCardTitle>Today</GlassCardTitle>
  <GlassCardDescription>3 of 4 sessions done</GlassCardDescription>
</GlassCard>`,
    props: [
      { name: 'tilt', type: 'boolean', default: 'false', description: 'Tilt slightly toward the pointer (skipped with reduced motion).' },
      { name: 'material', type: 'Material', default: "'frosted'", description: 'Any GlassSurface material.' },
      { name: 'adaptive', type: 'boolean', default: 'true', description: 'Keep text readable.' },
      { name: 'asChild', type: 'boolean', description: 'Render as your own element (article, section, link).' },
    ],
    a11y: ['Renders a div by default; use asChild to make it an article or a link.'],
    fallback: 'Frosted CSS card.',
  },
  {
    slug: 'pour-dialog',
    name: 'Pour Dialog',
    kind: 'component',
    summary: 'A dialog that pours out of the button that opened it and drains back into it.',
    problem: 'Modals that appear from nowhere break context. Pouring from the trigger keeps the connection between what you pressed and what opened.',
    builtOn: 'Radix Dialog',
    registry: 'pour-dialog',
    usage: `import { PourDialog, PourDialogTrigger, PourDialogContent, PourDialogTitle, PourDialogDescription, PourDialogClose } from '@/components/meniscus'

<PourDialog>
  <PourDialogTrigger>Settings</PourDialogTrigger>
  <PourDialogContent>
    <PourDialogTitle>Settings</PourDialogTitle>
    <PourDialogDescription>Tune your sessions.</PourDialogDescription>
    <PourDialogClose>Done</PourDialogClose>
  </PourDialogContent>
</PourDialog>`,
    props: [
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Controlled or uncontrolled.' },
      { name: 'PourDialogContent material', type: 'Material', default: "'frosted'", description: 'Panel glass.' },
      { name: 'PourDialogContent originRef', type: 'RefObject<HTMLElement>', description: 'Pour from another element instead of the trigger.' },
    ],
    keyboard: [{ keys: 'Esc', action: 'Close and return focus to the trigger' }, { keys: 'Tab', action: 'Cycles inside the dialog' }],
    a11y: ['Modal dialog with focus trap, labelled by its title and description (Radix).'],
    fallback: 'A frosted CSS panel fades in at its final position.',
  },
]

export const docBySlug = (slug: string) => docs.find((d) => d.slug === slug)
