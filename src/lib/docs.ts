/** Where /r/*.json is served. Unset: filled in on the client with the page's own origin. */
export const SITE_TOKEN = '{{SITE}}'
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '') || SITE_TOKEN

/** Replaces the site placeholder with the real origin (client only). */
export const withOrigin = (text: string) => (typeof window === 'undefined' ? text : text.split(SITE_TOKEN).join(window.location.origin))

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
    builtOn: 'a shared WebGL2 renderer, Radix Slot for asChild',
    registry: core,
    usage: `import { GlassSurface } from '@/components/glassui'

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
      { name: 'adaptive', type: 'boolean', default: 'false', description: 'Measure what is behind the glass and adjust tint and text colour to keep 4.5:1 contrast. Sets data-ink="dark|light" and --glass-ink.' },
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
    usage: `import { GlassBackdrop, GlassSurface } from '@/components/glassui'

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
    usage: `import { GlassBar, GlassBarLink } from '@/components/glassui'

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
    summary: 'The fill is liquid with a curved front edge that leans as you drag and settles with a wobble.',
    problem: 'Most sliders give flat, weak feedback. Here the fill shows direction and speed, and the glass bead thumb widens into a lens while you hold it, so value changes feel physical.',
    builtOn: 'Radix Slider',
    registry: 'liquid-slider',
    usage: `import { LiquidSlider } from '@/components/glassui'

<LiquidSlider aria-label="Rain volume" defaultValue={[60]} />`,
    props: [
      { name: 'value / defaultValue', type: 'number[]', description: 'Controlled or uncontrolled value (Radix convention). One number for a single bead, two for a range: the liquid fills between them.' },
      { name: 'minStepsBetweenThumbs', type: 'number', description: 'Range only: keep the beads at least this many steps apart.' },
      { name: 'onValueChange', type: '(v: number[]) => void', description: 'Called while dragging or pressing keys.' },
      { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: 'Range.' },
      { name: 'aria-label', type: 'string', description: 'Accessible name, unless you label it with aria-labelledby.' },
      { name: 'formatValue', type: '(v) => string', description: 'Text announced by screen readers (aria-valuetext) and shown in the bubble.' },
      { name: 'showValue', type: 'boolean', default: 'false', description: 'Show a value bubble while held.' },
      { name: 'marks', type: '(number | { value, label? })[]', description: 'Tick marks on the track; labelled ones show their label underneath. Ticks turn white once the liquid reaches them.' },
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
    slug: 'glass-tabs',
    name: 'Glass Tabs',
    kind: 'component',
    summary: 'Pick one of a few options: a solid pill slides to your choice and turns to clear glass on the way.',
    problem: 'Switching views needs clear, immediate feedback about where you are going. The pill travels from the old option to the new one, so the change is never a jump cut.',
    builtOn: 'Radix Toggle Group (single)',
    registry: 'glass-tabs',
    usage: `import { GlassTabs } from '@/components/glassui'

<GlassTabs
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
    a11y: ['Each option is a radio in a radio group (Radix).', 'The pill is decorative (aria-hidden).'],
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
    usage: `import { BeadSwitch } from '@/components/glassui'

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
    summary: 'Notifications that slide in on a spring and tuck into one stack instead of piling up.',
    problem: 'Toasts pile up and cover the screen. Here new ones slide in on a spring and older ones tuck behind as one stack; hover to fan them out, swipe to dismiss. They float over your page rather than a glass backdrop, so they use heavy frost that stays readable over text.',
    builtOn: 'Motion + a small store + ARIA live region',
    registry: 'merge-toasts',
    usage: `import { Toaster, toast } from '@/components/glassui'

// once, near the root
<Toaster />

// anywhere
toast.success('Session complete', { description: 'Take five minutes.' })

// loading, then done
const id = toast.loading('Uploading…')
await upload()
toast.update(id, { type: 'success', title: 'Uploaded' })`,
    props: [
      { name: "toast(title, opts)", type: '{ description?, action?: { label, onClick }, duration?, type?, icon?, dedupe? }', description: 'Shows a notification and returns its id. type: default, success, error, info, warning or loading. The same toast fired again while it shows counts up (×2) instead of stacking a copy; dedupe: false turns that off.' },
      { name: 'toast.success / .error / .info / .warning / .loading', type: '(title, opts)', description: 'Shortcuts with the matching icon. Loading toasts stay until updated or dismissed.' },
      { name: 'toast.promise(p, msgs)', type: '{ loading, success, error }', description: 'Shows a loading toast that turns into success or error when the promise settles.' },
      { name: 'toast.update(id, patch)', type: 'Partial<ToastData>', description: 'Change a toast in place, e.g. from loading to success.' },
      { name: 'Toaster position', type: "'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'", default: "'bottom-center'", description: 'Where the stack lives.' },
      { name: 'Toaster tone', type: "'light' | 'dark'", default: "'light'", description: 'Light or dark glass.' },
      { name: 'Toaster visible', type: 'number', default: '3', description: 'How many merged toasts peek out behind the front one.' },
      { name: 'Toaster expand', type: 'boolean', default: 'false', description: 'Always show every toast instead of merging.' },
      { name: 'Toaster offset', type: 'number', default: '20', description: 'Distance from the viewport edge, in px.' },
      { name: 'toast.dismiss(id?)', type: 'number', description: 'Dismiss one, or all.' },
      { name: 'Toaster label', type: 'string', default: "'Notifications'", description: 'Name of the notifications region.' },
    ],
    keyboard: [{ keys: 'Tab', action: 'Focus the stack: it fans out, then reach each action and dismiss button' }],
    a11y: ['New messages are announced politely (aria-live="polite").', 'Auto-dismiss pauses while the stack is hovered or focused.', 'Focusing the stack fans it out, so every message is reachable without a pointer.', 'Swipe to dismiss always has a dismiss button as well.'],
    fallback: 'Solid cards with reduced transparency or higher contrast; reduced motion swaps the springs for fades.',
  },
  {
    slug: 'lens-picker',
    name: 'Lens Picker',
    kind: 'component',
    summary: 'A wheel picker where a cylindrical lens magnifies the chosen value.',
    problem: 'Wheel pickers are hard to read on the web. The lens magnifies the selected row, and the drum curves the rest away.',
    builtOn: 'role="spinbutton"',
    registry: 'lens-picker',
    usage: `import { LensPicker } from '@/components/glassui'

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
    usage: `import { LiquidProgress, LiquidRing } from '@/components/glassui'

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
    usage: `import { CommandPalette } from '@/components/glassui'

const [open, setOpen] = useState(false)
<CommandPalette
  open={open}
  onOpenChange={setOpen}
  groups={[{ heading: 'Timer', items: [{ id: 'start', label: 'Start timer', onSelect: start }] }]}
/>`,
    props: [
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean / boolean / (v) => void', description: 'Controlled, or leave open out and let ⌘K manage it.' },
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
    usage: `import { GlassCard, GlassCardTitle, GlassCardDescription } from '@/components/glassui'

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
    usage: `import { PourDialog, PourDialogTrigger, PourDialogContent, PourDialogTitle, PourDialogDescription, PourDialogClose } from '@/components/glassui'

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
  {
    slug: 'glass-button',
    name: 'Glass Button',
    kind: 'component',
    summary: 'Solid at rest; pressed, it swells into a clear lens. Carries async actions with a label that morphs and a width that flows.',
    problem: 'Buttons are the most-pressed thing in any interface. This one sits solid at rest and swells into a clear, magnifying lens under your finger, with the label riding the swell. Give it onAction and it handles the whole async flow: the label blur-morphs to pending and done, the body flows to the new width, and the glass swells once when the work lands.',
    builtOn: '<button> + GlassSurface + Motion',
    registry: 'glass-button',
    usage: `import { GlassButton } from '@/components/glassui'

<GlassButton
  variant="tinted"
  pendingLabel="Saving"
  successLabel="Saved"
  onAction={save} // return the promise
>
  Save changes
</GlassButton>
<GlassButton asChild><a href="/docs">Read the docs</a></GlassButton>`,
    props: [
      { name: 'variant', type: "'clear' | 'frosted' | 'tinted' | 'dark'", default: "'clear'", description: 'Material. Tinted and dark use white text.' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'icon'", default: "'md'", description: 'Height and padding. icon is square; give it an aria-label.' },
      { name: 'onAction', type: '() => unknown', description: 'Runs on press. Return a promise to show the pending label until it settles, then the success label.' },
      { name: 'pendingLabel / successLabel', type: 'ReactNode', default: 'children', description: 'Labels while the action runs and after it succeeds.' },
      { name: 'resetAfter', type: 'number', default: '1800', description: 'Milliseconds before a success returns to idle. 0 keeps it.' },
      { name: 'onActionError', type: '(error) => void', description: 'Called when onAction throws or rejects; the button returns to idle.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Manual pending state when you manage the async work yourself.' },
      { name: 'tint', type: 'string', description: 'Any CSS colour for the glass.' },
      { name: 'asChild', type: 'boolean', description: 'Render as your own element, e.g. a link.' },
    ],
    keyboard: [{ keys: 'Enter / Space', action: 'Activate' }],
    a11y: ['A real <button> (or your element with asChild).', 'While pending or done it sets aria-disabled instead of disabled, so focus stays on the button; aria-busy while pending.', 'A status region announces the pending and success labels.', 'Reduced motion switches labels and width without animation.', 'Visible focus ring.'],
    fallback: 'Frosted CSS button that keeps its tint.',
  },
  {
    slug: 'glass-input',
    name: 'Glass Input',
    kind: 'component',
    summary: 'A text field whose frost clears on focus, with a floating label, hint, error and clear button.',
    problem: 'Fields on glass look washed out and lose their edges. This one reads as a frosted surface at rest and turns clear and bright while you type, so focus is unmistakable.',
    builtOn: '<input> + <label> + GlassSurface',
    registry: 'glass-input',
    usage: `import { GlassInput } from '@/components/glassui'

<GlassInput label="Email" type="email" clearable description="We only use it for your weekly summary." />`,
    props: [
      { name: 'label', type: 'string', description: 'Visible label (required). Floats up on focus or when filled.' },
      { name: 'description', type: 'string', description: 'Hint under the field (aria-describedby).' },
      { name: 'error', type: 'string', description: 'Error message; sets aria-invalid and replaces the hint.' },
      { name: 'leading', type: 'ReactNode', description: 'Icon before the text.' },
      { name: 'className / fieldClassName', type: 'string', description: 'Outer wrapper / the glass field itself.' },
      { name: 'clearable', type: 'boolean', default: 'false', description: 'Clear button when there is text.' },
      { name: '...input props', type: 'InputHTMLAttributes', description: 'value, onChange, type, name, autoComplete…' },
    ],
    a11y: ['Native input with a real <label>; the label floats with CSS, so autofill and form resets stay in sync.', 'Hint and error are linked with aria-describedby; errors set aria-invalid and are announced politely.', 'The clear button has an accessible name and returns focus to the field.'],
    fallback: 'Frosted CSS field; the label still floats.',
  },
  {
    slug: 'bubble-checkbox',
    name: 'Bubble Checkbox',
    kind: 'component',
    summary: 'A glass bubble that floods with colour from the centre on a spring while the mark draws itself.',
    problem: 'Checklists feel flat. Each check here is a small satisfying moment, and the parent checkbox shows a mixed state for partial selection.',
    builtOn: 'Radix Checkbox + Motion',
    registry: 'bubble-checkbox',
    usage: `import { BubbleCheckbox } from '@/components/glassui'

<label className="flex items-center gap-3">
  <BubbleCheckbox defaultChecked /> Morning pages
</label>`,
    props: [
      { name: 'checked / defaultChecked', type: "boolean | 'indeterminate'", description: 'Controlled or uncontrolled state.' },
      { name: 'onCheckedChange', type: "(v: boolean | 'indeterminate') => void", description: 'Called on toggle.' },
      { name: 'color', type: 'string', default: 'var(--lake)', description: 'Liquid colour.' },
      { name: 'size', type: 'number', default: '22', description: 'Size in px.' },
    ],
    keyboard: [{ keys: 'Space', action: 'Toggle' }],
    a11y: ['role="checkbox" with aria-checked, including "mixed" (Radix).', 'Wrap in a <label> or pass aria-label.'],
    fallback: 'Same colour fill and check; the dome becomes a plain rim. Reduced motion skips the springs.',
  },
  {
    slug: 'glass-tooltip',
    name: 'Glass Tooltip',
    kind: 'component',
    summary: 'A small pill of clear glass that condenses out of the edge of its trigger.',
    problem: 'Icon-only buttons need names that sighted users can see too. The tooltip grows from the side that faces the trigger, so it is obvious what it describes.',
    builtOn: 'Radix Tooltip',
    registry: 'glass-tooltip',
    usage: `import { GlassTooltip, GlassTooltipProvider, GlassButton } from '@/components/glassui'

<GlassTooltipProvider>
  <GlassTooltip content="Bold">
    <GlassButton size="icon" aria-label="Bold"><BoldIcon /></GlassButton>
  </GlassTooltip>
</GlassTooltipProvider>`,
    props: [
      { name: 'content', type: 'ReactNode', description: 'Short text.' },
      { name: 'side', type: "'top' | 'right' | 'bottom' | 'left'", default: "'top'", description: 'Preferred side; flips to stay on screen.' },
      { name: 'tone', type: "'light' | 'dark'", default: "'light'", description: 'Clear light glass or smoky dark glass.' },
      { name: 'delay', type: 'number', description: 'Open delay in ms (default 350).' },
      { name: 'sideOffset', type: 'number', default: '10', description: 'Distance from the trigger in px.' },
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Controlled or uncontrolled. GlassTooltipProvider is optional; use it to share timing.' },
    ],
    keyboard: [{ keys: 'Tab', action: 'Focusing the trigger shows it' }, { keys: 'Esc', action: 'Hide' }],
    a11y: ['Opens on hover and keyboard focus; linked with aria-describedby (Radix).', 'Not for essential information: keep the trigger labelled.'],
    fallback: 'A frosted CSS pill in the same tone.',
  },
  {
    slug: 'glass-popover',
    name: 'Glass Popover',
    kind: 'component',
    summary: 'A small surface that pours out of its button, right where it is.',
    problem: 'Quick settings and confirmations should appear next to what you pressed without a full dialog. The popover pours from the trigger and drains back into it.',
    builtOn: 'Radix Popover',
    registry: 'glass-popover',
    usage: `import { GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassButton } from '@/components/glassui'

<GlassPopover>
  <GlassPopoverTrigger asChild><GlassButton>Remind me</GlassButton></GlassPopoverTrigger>
  <GlassPopoverContent>…</GlassPopoverContent>
</GlassPopover>`,
    props: [
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Controlled or uncontrolled.' },
      { name: 'GlassPopoverContent side / align / sideOffset', type: 'Radix Popover props', description: 'Placement; flips to stay on screen.' },
    ],
    keyboard: [{ keys: 'Enter / Space', action: 'Open from the trigger' }, { keys: 'Esc', action: 'Close and return focus' }],
    a11y: ['Focus moves into the popover and returns to the trigger on close.', 'aria-expanded and aria-controls on the trigger (Radix).'],
    fallback: 'Frosted CSS panel.',
  },
  {
    slug: 'magnifier-lens',
    name: 'Magnifier Lens',
    kind: 'component',
    summary: 'An optical magnifier for photos, maps and fine print.',
    problem: 'Zooming into a product photo or a map usually means leaving the page. The lens follows your pointer or finger, its rim compresses the edges like real glass, and the middle magnifies.',
    builtOn: 'GlassBackdrop + GlassSurface',
    registry: 'magnifier-lens',
    usage: `import { MagnifierLens } from '@/components/glassui'

<MagnifierLens src="/watch.jpg" alt="Steel watch face" zoom={2.5} className="h-96" />`,
    props: [
      { name: 'src', type: 'string', description: 'Image to inspect (same-origin or CORS-enabled).' },
      { name: 'scene', type: 'SceneName | SceneDef', description: 'Or inspect a scene.' },
      { name: 'alt', type: 'string', description: 'Description for screen readers (required).' },
      { name: 'zoom', type: 'number', default: '2.2', description: 'Starting magnification, 1.5 to 4.' },
      { name: 'size', type: 'number', default: '168', description: 'Lens diameter in px.' },
    ],
    keyboard: [{ keys: '← → ↑ ↓', action: 'Move the lens (Shift for bigger steps)' }, { keys: '+ / −', action: 'Zoom in / out (announced)' }, { keys: '⌘/Ctrl + wheel', action: 'Zoom' }],
    a11y: ['The image keeps its alt text.', 'Zoom changes are announced politely.'],
    fallback: 'The image shows; the lens becomes a frosted CSS circle.',
  },
  {
    slug: 'glass-dock',
    name: 'Glass Dock',
    kind: 'component',
    summary: 'Icons swell as the pointer passes and the shared glass stretches like a membrane.',
    problem: 'Launchers and tool palettes need big targets without wasting space. Items grow when you approach them, and the keyboard magnifies the focused item too.',
    builtOn: 'role="toolbar" with roving focus',
    registry: 'glass-dock',
    usage: `import { GlassDock } from '@/components/glassui'

<GlassDock aria-label="Apps" items={[{ id: 'notes', label: 'Notes', icon: <NotesIcon />, onSelect: openNotes }]} />`,
    props: [
      { name: 'items', type: '{ id, label, icon, onSelect?, active? }[]', description: 'The items. label is the accessible name.' },
      { name: 'size', type: 'number', default: '48', description: 'Resting icon size.' },
      { name: 'magnification', type: 'number', default: '1.65', description: 'How much icons grow (1 = off).' },
    ],
    keyboard: [{ keys: '← →', action: 'Move between items' }, { keys: 'Home / End', action: 'First / last' }, { keys: 'Enter / Space', action: 'Select' }],
    a11y: ['role="toolbar" with a single tab stop (roving tabindex).', 'Active items expose aria-pressed.'],
    fallback: 'Frosted CSS dock; magnification still works.',
  },
  {
    slug: 'thaw-skeleton',
    name: 'Thaw Skeleton',
    kind: 'component',
    summary: 'Loading states as frost: content waits under glass with a soft light passing through, then comes into focus.',
    problem: 'Shimmer skeletons are noisy and say nothing about what is coming. Thaw keeps the real layout under a pane of frost with a slow wash of light, then melts the frost away as the content comes into focus.',
    builtOn: 'GlassSurface + Motion',
    registry: 'thaw-skeleton',
    usage: `import { Thaw, ThawBlock } from '@/components/glassui'

<Thaw loading={isLoading}>
  <ProfileCard user={user} />
</Thaw>

<ThawBlock className="h-3 w-40" />`,
    props: [
      { name: 'loading', type: 'boolean', description: 'Frosted while true; thaws when it turns false.' },
      { name: 'loadingLabel', type: 'string', default: "'Loading'", description: 'Announced while loading.' },
      { name: 'radius', type: 'number', default: '22', description: 'Corner radius of the ice.' },
      { name: 'ThawBlock', type: '{ className, radius }', description: 'A frosted placeholder line, avatar or card.' },
    ],
    a11y: ['aria-busy on the region and a status message while loading.', 'Content under the ice is inert, so it cannot be focused early.'],
    fallback: 'Frosted CSS ice with the same melt. Reduced motion swaps it for an instant change.',
  },
  {
    slug: 'number-roll',
    name: 'Number Roll',
    kind: 'component',
    summary: 'A number that rolls: each digit spins on its own spring with a soft motion blur.',
    problem: 'Jumping numbers are hard to follow. Rolling digits show the direction and size of a change at a glance.',
    builtOn: 'Intl.NumberFormat',
    registry: 'number-roll',
    usage: `import { NumberRoll } from '@/components/glassui'

<NumberRoll value={52.1} format={{ minimumFractionDigits: 1 }} suffix=" km" />`,
    props: [
      { name: 'value', type: 'number', description: 'The number.' },
      { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Decimals, currency, percent, compact…' },
      { name: 'locale', type: 'string', description: 'Locale for formatting.' },
      { name: 'suffix', type: 'ReactNode', description: 'Unit after the number.' },
    ],
    a11y: ['Screen readers get the formatted value as plain text; the rolling digits are hidden from them.'],
    fallback: 'Pure CSS transforms; works everywhere.',
  },
  {
    slug: 'liquid-chart',
    name: 'Liquid Chart',
    kind: 'component',
    summary: 'A bar chart of glass tubes that fill with liquid and slosh when values change.',
    problem: 'Small dashboards need charts that are glanceable and accessible. Bars pour in when the chart is seen, every value is reachable by keyboard, and screen readers get a summary.',
    builtOn: 'a labelled list of focusable data points',
    registry: 'liquid-chart',
    usage: `import { LiquidChart } from '@/components/glassui'

<LiquidChart label="Focus hours" unit="h" data={[{ label: 'Mon', value: 2.5 }, { label: 'Tue', value: 3.2 }]} />`,
    props: [
      { name: 'data', type: '{ label, value }[]', description: 'The bars.' },
      { name: 'label', type: 'string', description: 'Chart name, used in the spoken summary.' },
      { name: 'unit', type: 'string', description: 'Unit after values.' },
      { name: 'max', type: 'number', description: 'Top of the scale (default: largest value + 10%).' },
      { name: 'height / color / format', type: 'number / string / (v) => string', description: 'Look and number formatting.' },
    ],
    keyboard: [{ keys: '← →', action: 'Move between bars' }, { keys: 'Home / End', action: 'First / last bar' }],
    a11y: ['A list named after the chart, described by a full spoken summary.', 'Each bar is a focusable data point (roving tabindex) named with its label and value.'],
    fallback: 'Frosted CSS tubes; liquid motion unchanged.',
  },
  {
    slug: 'glass-search',
    name: 'Glass Search',
    kind: 'component',
    summary: 'A search field that grows into its results as one body of glass.',
    problem: 'Search usually opens a separate dropdown that pops in. Here the field itself grows down over its results on a spring and shuts over them again, so where the results came from is never in doubt. Chips narrow the search to one group.',
    builtOn: 'cmdk (combobox + listbox)',
    registry: 'glass-search',
    usage: `import { GlassSearch } from '@/components/glassui'

<GlassSearch
  label="Search"
  items={[
    { value: 'notes', label: 'Notes', group: 'Apps' },
    { value: 'q3', label: 'Q3 plan.pdf', group: 'Files' },
  ]}
  onSelect={(item) => open(item.value)}
/>`,
    props: [
      { name: 'items', type: '{ value, label, group?, hint?, icon?, keywords? }[]', description: 'What can be found. Items with a group get a chip to narrow the search.' },
      { name: 'label', type: 'string', description: 'Accessible name of the field.' },
      { name: 'onSelect', type: '(item) => void', description: 'Called with the chosen result; the field then empties.' },
      { name: 'scopes', type: 'boolean', description: 'Show group chips (default: when there are two or more groups).' },
      { name: 'maxRows', type: 'number', default: '6', description: 'Rows shown before the list scrolls.' },
      { name: 'placeholder / emptyText', type: 'string', description: 'Copy.' },
    ],
    keyboard: [{ keys: '↑ ↓', action: 'Move through results' }, { keys: 'Enter', action: 'Choose the highlighted result' }, { keys: 'Esc', action: 'Clear the field' }, { keys: 'Backspace', action: 'In an empty field, remove the group filter' }],
    a11y: ['Combobox and listbox semantics from cmdk; the highlighted result is announced.', 'Group chips are toggle buttons (aria-pressed).'],
    fallback: 'Frosted CSS field that grows the same way.',
  },
  {
    slug: 'glass-select',
    name: 'Glass Select',
    kind: 'component',
    summary: 'A select whose list swells out of its field as one body of glass, holds on by a neck that snaps, and closes the same way back.',
    problem: 'Dropdowns usually pop in from nowhere. Here the list grows out of the field you pressed, so it is obvious what it belongs to; the neck lets go as it settles, and closing plays the same motion backwards into the field. The chosen label blur-morphs into place.',
    builtOn: 'Radix Select + GlassSurface + Motion',
    registry: 'glass-select',
    usage: `import { GlassSelect } from '@/components/glassui'

<GlassSelect
  label="Delivery"
  placeholder="Choose a speed"
  options={[
    { value: 'standard', label: 'Standard' },
    { value: 'express', label: 'Express' },
    { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
  ]}
  onValueChange={setSpeed}
/>`,
    props: [
      { name: 'options', type: '{ value, label, icon?, disabled? }[]', description: 'The choices.' },
      { name: 'label', type: 'ReactNode', description: 'Visible label above the field. Without one, pass aria-label.' },
      { name: 'value / defaultValue', type: 'string', description: 'Controlled or uncontrolled selection.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Called with the chosen value.' },
      { name: 'placeholder', type: 'string', default: "'Select…'", description: 'Shown until something is chosen.' },
      { name: 'name / required', type: 'string / boolean', description: 'Take part in a native form.' },
      { name: 'sideOffset', type: 'number', default: '12', description: 'Gap between the field and the list once the neck has let go.' },
      { name: 'disabled', type: 'boolean', description: 'Disable the field.' },
    ],
    keyboard: [{ keys: 'Space / Enter / ↓', action: 'Open the list' }, { keys: '↑ ↓', action: 'Move through options' }, { keys: 'Type', action: 'Jump to an option by its first letters' }, { keys: 'Enter', action: 'Choose' }, { keys: 'Esc', action: 'Close without choosing' }],
    a11y: ['Combobox and listbox semantics, typeahead and focus return from Radix Select.', 'The field is named by its visible label and shows the chosen value.', 'With a name, a hidden native select submits the value with the form.', 'Reduced motion opens and closes the list without the swell.'],
    fallback: 'A frosted CSS field and list.',
  },
  {
    slug: 'glass-island',
    name: 'Glass Island',
    kind: 'component',
    summary: 'A Dynamic Island of black glass for live activities: compact, minimal and expanded, with a second activity that splits off as its own bubble.',
    problem: 'A live activity (a timer, a delivery, a call) needs to stay visible without taking over the page, and to open up when someone wants more. The island follows Apple’s Live Activity rules: compact shows a leading and a trailing piece of live information; touch and hold expands it, and those two pieces travel to the top corners instead of disappearing while the island grows to fit what is below them; minimal shrinks it to a circle that still shows live data; a second activity separates from it like a drop. An important update can expand it for a moment, then it settles back.',
    builtOn: 'GlassSurface (blob union for the detached bubble)',
    registry: 'glass-island',
    usage: `import { GlassIsland } from '@/components/glassui'

<GlassIsland
  label="Focus timer"
  keyline="rgb(255 159 10 / 0.35)"
  leading={<span className="text-[#ff9f0a]">Focus</span>}
  trailing={<span className="text-[#ff9f0a]">{time}</span>}
  minimal={<span className="text-[#ff9f0a]">{minutes}m</span>}
  expanded={<TimerDetails />}
/>`,
    props: [
      { name: 'label', type: 'string', description: 'Accessible name of the island, e.g. "Focus timer".' },
      { name: 'presentation / defaultPresentation / onPresentationChange', type: "'idle' | 'compact' | 'minimal' | 'expanded'", default: "'compact'", description: 'Controlled or uncontrolled presentation.' },
      { name: 'leading / trailing', type: 'ReactNode', description: 'Compact content at each end. Keep them narrow and about the same width; they stay in the top corners when expanded.' },
      { name: 'minimal', type: 'ReactNode', description: 'What shows in the small circle. Prefer live data (a time) to a logo.' },
      { name: 'expanded', type: 'ReactNode', description: 'Content under the leading/trailing row. The island’s height follows it, and grows or shrinks when it changes.' },
      { name: 'detached / detachedLabel', type: 'ReactNode / string', description: 'A second activity, shown as a separate bubble that splits off the island.' },
      { name: 'keyline', type: 'string', description: 'Colour of the thin line around the island; match it to your content.' },
      { name: 'onPress', type: '() => void', description: 'Tap action, e.g. open the related screen. Without it a tap toggles expanded. Touch and hold always expands.' },
      { name: 'alert / alertLabel / alertDuration', type: 'string | number / string / number', default: '– / – / 3000', description: 'Change alert to expand the island briefly for an important update; alertLabel is announced.' },
      { name: 'expandedWidth / gap', type: 'number', default: '360 / 64', description: 'Expanded width, and the room between leading and trailing in compact.' },
    ],
    keyboard: [{ keys: 'Enter / Space', action: 'Press the island (opens expanded unless onPress is set)' }, { keys: '↓', action: 'Expand' }, { keys: 'Esc', action: 'Collapse back to compact or minimal' }, { keys: 'Tab', action: 'Reach the control inside the expanded island' }],
    a11y: ['A named region with one button, the island itself, whose aria-expanded tracks the presentation.', 'Expanded content is inert and hidden from screen readers until it shows.', 'Alerts are announced once through a polite live region; ticking values are not announced.', 'Reduced motion swaps the morph for an instant change and a short fade.'],
    fallback: 'An opaque black island, as Apple draws it, with the same layout and behaviour.',
  },
  {
    slug: 'glass-stepper',
    name: 'Glass Stepper',
    kind: 'component',
    summary: 'A stepper on one capsule of glass that leans toward the side you press, with digits that roll and a bump at its limits.',
    problem: 'Steppers usually give no sign they did anything until the number changes, and nothing at all at their limits. Here a press pushes the glass toward that side, holding repeats faster and faster, and at the minimum or maximum the glass gives a small elastic bump so you know you hit the end. The value rolls digit by digit, so a change of ten reads differently from a change of one.',
    builtOn: 'GlassSurface + Number Roll',
    registry: 'glass-stepper',
    usage: `import { GlassStepper } from '@/components/glassui'

<GlassStepper
  label="Guests"
  value={guests}
  onValueChange={setGuests}
  min={1}
  max={12}
/>`,
    props: [
      { name: 'value / defaultValue', type: 'number', description: 'Controlled or uncontrolled value.' },
      { name: 'onValueChange', type: '(value: number) => void', description: 'Called on every change, including each repeat while held.' },
      { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: 'Range and the change per press. Values snap to the step.' },
      { name: 'largeStep', type: 'number', default: 'step × 10', description: 'Change per Shift-press, Shift+arrow and Page Up/Down.' },
      { name: 'label', type: 'ReactNode', description: 'Visible label beside the stepper. Without one, pass aria-label.' },
      { name: 'unit', type: 'ReactNode', description: 'Shown after the value, e.g. "min".' },
      { name: 'format', type: 'Intl.NumberFormatOptions', description: "How the value is written, e.g. { style: 'percent' }." },
      { name: 'formatValue', type: '(value: number) => string', description: 'What screen readers hear, e.g. "25 minutes".' },
      { name: 'disabled', type: 'boolean', description: 'Disable the stepper.' },
    ],
    keyboard: [{ keys: '↑ / →', action: 'Increase by one step' }, { keys: '↓ / ←', action: 'Decrease by one step' }, { keys: 'Shift + arrow, Page Up / Down', action: 'Change by the large step' }, { keys: 'Home / End', action: 'Jump to the minimum or maximum' }],
    a11y: ['One tab stop: a spin button with its value, range and readable value text. The − and + buttons are named but kept out of the tab order.', 'Screen reader and switch "clicks" on − and + work without a pointer.', 'At a limit the button dims and the glass bumps; the value never goes out of range.', 'Reduced motion keeps the bump and lean still and the digits change without rolling.'],
    fallback: 'A frosted CSS capsule.',
  },
  {
    slug: 'glass-menu',
    name: 'Glass Menu',
    kind: 'component',
    summary: 'A menu button whose own glass grows into the menu, then shrinks back into the button when you are done.',
    problem: 'Most menus appear as a second box next to the button, so the eye has to work out what opened what. Here the button itself becomes the menu: its edges travel out to the menu’s edges, the corner nearest the button stays pinned, and the label fades as the actions rise in. Closing is quicker and folds straight back into the button, so dismissing never feels like waiting.',
    builtOn: 'Radix Dropdown Menu + GlassSurface',
    registry: 'glass-menu',
    usage: `import { GlassMenu } from '@/components/glassui'

<GlassMenu
  aria-label="More actions"
  items={[
    { label: 'Duplicate', shortcut: '⌘D', onSelect: duplicate },
    { label: 'Share…', onSelect: share },
    { type: 'separator' },
    { label: 'Delete', destructive: true, confirm: 'Delete this note?', onSelect: remove },
  ]}
>
  <MoreIcon />
</GlassMenu>`,
    props: [
      { name: 'items', type: "({ label, icon?, shortcut?, onSelect?, destructive?, confirm?, disabled?, checked? } | { type: 'separator' } | { type: 'label', label })[]", description: 'The rows, in order. Separators and labels group related actions.' },
      { name: 'children', type: 'ReactNode', description: 'What the button shows: a label, an icon, or both.' },
      { name: 'aria-label', type: 'string', description: 'Name for an icon-only button.' },
      { name: 'side / align', type: "'top' | 'bottom' / 'start' | 'center' | 'end'", default: "'bottom' / 'start'", description: 'Which way the menu grows out of the button. It opens over the button, keeping the edges it shares with it.' },
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean / boolean / (open) => void', description: 'Controlled or uncontrolled open state.' },
      { name: 'className / menuClassName', type: 'string', description: 'Classes for the button and for the menu panel.' },
      { name: 'disabled', type: 'boolean', description: 'Disable the button.' },
    ],
    keyboard: [{ keys: 'Space / Enter / ↓', action: 'Open the menu on its first action' }, { keys: '↑ ↓', action: 'Move through actions (wraps around)' }, { keys: 'Type', action: 'Jump to an action by its first letters' }, { keys: 'Enter', action: 'Run the action' }, { keys: 'Esc', action: 'Close and return focus to the button' }],
    a11y: ['Menu button and menu semantics, typeahead and focus return from Radix Dropdown Menu.', 'Icon-only buttons take an aria-label; shortcuts are shown as hints, never as the only way in.', 'Destructive actions are marked with words and colour, not colour alone, and can ask for a second press; the question is announced.', 'Reduced motion opens and closes the menu without the morph.'],
    fallback: 'A frosted CSS button and menu.',
  },
]

export const docBySlug = (slug: string) => docs.find((d) => d.slug === slug)
