/**
 * Where /r/*.json is served. NEXT_PUBLIC_SITE_URL (on Vercel, next.config fills it from the
 * production domain) puts a real URL in the server HTML for crawlers and no-JS readers. Unset:
 * filled in on the client with the page's own origin.
 */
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

const entries: DocEntry[] = [
  {
    slug: 'surface',
    name: 'Surface',
    kind: 'foundation',
    summary: 'The building block. Turns any element into refracting glass.',
    problem: 'Every component in the kit is an ordinary accessible control with a Surface layered on top. Use it for your own glass pieces: buttons, panels, chips.',
    builtOn: 'a shared WebGL2 renderer, Radix Slot for asChild',
    registry: core,
    usage: `import { Surface } from '@/components/glassui'

<Surface asChild interactive radius="pill" className="px-6 py-3">
  <button>Start focus</button>
</Surface>`,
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
    slug: 'backdrop',
    name: 'Backdrop',
    kind: 'foundation',
    summary: 'The scene glass bends: a built-in animated scene, your own canvas drawing, or an image.',
    problem: 'Real refraction needs real pixels behind the glass. Backdrop paints them and shares them with the renderer, so every surface on top bends exactly what you see.',
    builtOn: 'Canvas2D + the shared renderer',
    registry: core,
    usage: `import { Backdrop, Surface } from '@/components/glassui'

<Backdrop scene="sky" className="grid min-h-[60vh] place-items-center">
  <Surface interactive radius="pill" className="h-16 w-72" />
</Backdrop>`,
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
    slug: 'navbar',
    name: 'Navbar',
    kind: 'component',
    summary: 'A navigation bar that stays readable over anything.',
    problem: 'Glass navigation bars become unreadable over busy images. Navbar samples what is behind it as you scroll and adjusts its tint and text colour to keep WCAG AA contrast.',
    builtOn: 'nav landmark + Surface (adaptive)',
    registry: 'navbar',
    usage: `import { Navbar, NavbarLink } from '@/components/glassui'

<Navbar hideOnScroll aria-label="Main">
  <NavbarLink href="/" active>Home</NavbarLink>
  <NavbarLink href="/docs">Docs</NavbarLink>
</Navbar>`,
    props: [
      { name: 'hideOnScroll', type: 'boolean', default: 'false', description: 'Slide away while scrolling down, return when scrolling up or when anything inside gets focus.' },
      { name: 'position', type: "'fixed' | 'static'", default: "'fixed'", description: 'Float over the page or sit in the flow.' },
      { name: 'aria-label', type: 'string', default: "'Main'", description: 'Name of the navigation landmark.' },
      { name: 'NavbarLink active', type: 'boolean', description: 'Marks the current page (aria-current="page").' },
    ],
    keyboard: [{ keys: 'Tab', action: 'Moves through links; a hidden bar slides back when it receives focus.' }],
    a11y: ['Rendered as a <nav> landmark.', 'Text colour switches between dark and light ink to keep 4.5:1 contrast over the content behind.'],
    fallback: 'Frosted CSS bar with the same adaptive ink.',
  },
  {
    slug: 'slider',
    name: 'Slider',
    kind: 'component',
    summary: 'The fill is liquid with a curved front edge that leans as you drag and settles with a wobble.',
    problem: 'Most sliders give flat, weak feedback. Here the fill shows direction and speed, and the glass bead thumb widens into a lens while you hold it, so value changes feel physical.',
    builtOn: 'Radix Slider',
    registry: 'slider',
    usage: `import { Slider } from '@/components/glassui'

<Slider aria-label="Rain volume" defaultValue={[60]} />`,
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
    slug: 'tabs',
    name: 'Tabs',
    kind: 'component',
    summary: 'Pick one of a few options: a solid pill slides to your choice and turns to clear glass on the way.',
    problem: 'Switching views needs clear, immediate feedback about where you are going. The pill travels from the old option to the new one, so the change is never a jump cut.',
    builtOn: 'Radix Toggle Group (single)',
    registry: 'tabs',
    usage: `import { Tabs } from '@/components/glassui'

<Tabs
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
    slug: 'switch',
    name: 'Switch',
    kind: 'component',
    summary: 'A glass bead rolls across and liquid colour fills the track behind it.',
    problem: 'Small switches make their state easy to misread. The filled track and the bead position make on and off unmistakable.',
    builtOn: 'Radix Switch',
    registry: 'switch',
    usage: `import { Switch } from '@/components/glassui'

<label className="flex items-center gap-3">
  Auto-start breaks <Switch defaultChecked />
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
    slug: 'toast',
    name: 'Toast',
    kind: 'component',
    summary: 'Notifications that slide in on a spring and tuck into one stack instead of piling up.',
    problem: 'Toasts pile up and cover the screen. Here new ones slide in on a spring and older ones tuck behind as one stack; hover to fan them out, swipe to dismiss. They float over your page rather than a glass backdrop, so they use heavy frost that stays readable over text.',
    builtOn: 'Motion + a small store + ARIA live region',
    registry: 'toast',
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
    slug: 'picker',
    name: 'Picker',
    kind: 'component',
    summary: 'A wheel picker where a cylindrical lens magnifies the chosen value.',
    problem: 'Wheel pickers are hard to read on the web. The lens magnifies the selected row, and the drum curves the rest away.',
    builtOn: 'role="spinbutton"',
    registry: 'picker',
    usage: `import { Picker } from '@/components/glassui'

<Picker aria-label="Minutes" values={[5, 10, 15, 20, 25, 30]} defaultValue={25} />`,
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
    slug: 'progress',
    name: 'Progress',
    kind: 'component',
    summary: 'Liquid climbs a glass tube or ring and sloshes when the value jumps.',
    problem: 'Static progress bars make jumps feel jarring. The liquid eases in and shows change without flashing.',
    builtOn: 'role="progressbar"',
    registry: 'progress',
    usage: `import { Progress, ProgressRing } from '@/components/glassui'

<Progress value={60} aria-label="Upload" />
<ProgressRing value={40} aria-label="Session" valueText="15 minutes left">15:00</ProgressRing>`,
    props: [
      { name: 'value', type: 'number | null', description: 'Progress from 0 to max. null shows an indeterminate flow.' },
      { name: 'max', type: 'number', default: '100', description: 'Maximum.' },
      { name: 'valueText', type: 'string', description: 'What screen readers announce, e.g. "12 minutes left".' },
      { name: 'size / thickness', type: 'number', default: '220 / 12', description: 'ProgressRing only.' },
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
    slug: 'card',
    name: 'Card',
    kind: 'component',
    summary: 'A frosted content surface with a refracting rim and readable text.',
    problem: 'Content on glass is hard to read. Card uses adaptive tint by default, so its text keeps contrast over any background.',
    builtOn: 'Surface (adaptive) + asChild',
    registry: 'card',
    usage: `import { Card, CardTitle, CardDescription } from '@/components/glassui'

<Card tilt>
  <CardTitle>Today</CardTitle>
  <CardDescription>3 of 4 sessions done</CardDescription>
</Card>`,
    props: [
      { name: 'tilt', type: 'boolean', default: 'false', description: 'Tilt slightly toward the pointer (skipped with reduced motion).' },
      { name: 'material', type: 'Material', default: "'frosted'", description: 'Any Surface material.' },
      { name: 'adaptive', type: 'boolean', default: 'true', description: 'Keep text readable.' },
      { name: 'asChild', type: 'boolean', description: 'Render as your own element (article, section, link).' },
    ],
    a11y: ['Renders a div by default; use asChild to make it an article or a link.'],
    fallback: 'Frosted CSS card.',
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    kind: 'component',
    summary: 'A dialog that pours out of the button that opened it and drains back into it.',
    problem: 'Modals that appear from nowhere break context. Pouring from the trigger keeps the connection between what you pressed and what opened.',
    builtOn: 'Radix Dialog',
    registry: 'dialog',
    usage: `import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@/components/glassui'

<Dialog>
  <DialogTrigger>Settings</DialogTrigger>
  <DialogContent>
    <DialogTitle>Settings</DialogTitle>
    <DialogDescription>Tune your sessions.</DialogDescription>
    <DialogClose>Done</DialogClose>
  </DialogContent>
</Dialog>`,
    props: [
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Controlled or uncontrolled.' },
      { name: 'DialogContent material', type: 'Material', default: "'frosted'", description: 'Panel glass.' },
      { name: 'DialogContent originRef', type: 'RefObject<HTMLElement>', description: 'Pour from another element instead of the trigger.' },
    ],
    keyboard: [{ keys: 'Esc', action: 'Close and return focus to the trigger' }, { keys: 'Tab', action: 'Cycles inside the dialog' }],
    a11y: ['Modal dialog with focus trap, labelled by its title and description (Radix).'],
    fallback: 'A frosted CSS panel fades in at its final position.',
  },
  {
    slug: 'button',
    name: 'Button',
    kind: 'component',
    summary: 'Solid at rest; pressed, it swells into a clear lens. Carries async actions with a label that morphs and a width that flows.',
    problem: 'Buttons are the most-pressed thing in any interface. This one sits solid at rest and swells into a clear, magnifying lens under your finger, with the label riding the swell. Give it onAction and it handles the whole async flow: the label blur-morphs to pending and done, the body flows to the new width, and the glass swells once when the work lands.',
    builtOn: '<button> + Surface + Motion',
    registry: 'button',
    usage: `import { Button } from '@/components/glassui'

<Button
  variant="tinted"
  pendingLabel="Saving"
  successLabel="Saved"
  onAction={save} // return the promise
>
  Save changes
</Button>
<Button asChild><a href="/docs">Read the docs</a></Button>`,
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
    slug: 'input',
    name: 'Input',
    kind: 'component',
    summary: 'A text field whose frost clears on focus, with a floating label, hint, error and clear button.',
    problem: 'Fields on glass look washed out and lose their edges. This one reads as a frosted surface at rest and turns clear and bright while you type, so focus is unmistakable.',
    builtOn: '<input> + <label> + Surface',
    registry: 'input',
    usage: `import { Input } from '@/components/glassui'

<Input label="Email" type="email" clearable description="We only use it for your weekly summary." />`,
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
    slug: 'checkbox',
    name: 'Checkbox',
    kind: 'component',
    summary: 'A glass bubble that floods with colour from the centre on a spring while the mark draws itself.',
    problem: 'Checklists feel flat. Each check here is a small satisfying moment, and the parent checkbox shows a mixed state for partial selection.',
    builtOn: 'Radix Checkbox + Motion',
    registry: 'checkbox',
    usage: `import { Checkbox } from '@/components/glassui'

<label className="flex items-center gap-3">
  <Checkbox defaultChecked /> Morning pages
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
    slug: 'tooltip',
    name: 'Tooltip',
    kind: 'component',
    summary: 'A small pill of clear glass that condenses out of the edge of its trigger.',
    problem: 'Icon-only buttons need names that sighted users can see too. The tooltip grows from the side that faces the trigger, so it is obvious what it describes.',
    builtOn: 'Radix Tooltip',
    registry: 'tooltip',
    usage: `import { Tooltip, TooltipProvider, Button } from '@/components/glassui'

<TooltipProvider>
  <Tooltip content="Bold">
    <Button size="icon" aria-label="Bold"><BoldIcon /></Button>
  </Tooltip>
</TooltipProvider>`,
    props: [
      { name: 'content', type: 'ReactNode', description: 'Short text.' },
      { name: 'side', type: "'top' | 'right' | 'bottom' | 'left'", default: "'top'", description: 'Preferred side; flips to stay on screen.' },
      { name: 'tone', type: "'light' | 'dark'", default: "'light'", description: 'Clear light glass or smoky dark glass.' },
      { name: 'delay', type: 'number', description: 'Open delay in ms (default 350).' },
      { name: 'sideOffset', type: 'number', default: '10', description: 'Distance from the trigger in px.' },
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Controlled or uncontrolled. TooltipProvider is optional; use it to share timing.' },
    ],
    keyboard: [{ keys: 'Tab', action: 'Focusing the trigger shows it' }, { keys: 'Esc', action: 'Hide' }],
    a11y: ['Opens on hover and keyboard focus; linked with aria-describedby (Radix).', 'Not for essential information: keep the trigger labelled.'],
    fallback: 'A frosted CSS pill in the same tone.',
  },
  {
    slug: 'popover',
    name: 'Popover',
    kind: 'component',
    summary: 'A small surface that pours out of its button, right where it is.',
    problem: 'Quick settings and confirmations should appear next to what you pressed without a full dialog. The popover pours from the trigger and drains back into it.',
    builtOn: 'Radix Popover',
    registry: 'popover',
    usage: `import { Popover, PopoverTrigger, PopoverContent, Button } from '@/components/glassui'

<Popover>
  <PopoverTrigger asChild><Button>Remind me</Button></PopoverTrigger>
  <PopoverContent>…</PopoverContent>
</Popover>`,
    props: [
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Controlled or uncontrolled.' },
      { name: 'PopoverContent side / align / sideOffset', type: 'Radix Popover props', description: 'Placement; flips to stay on screen.' },
    ],
    keyboard: [{ keys: 'Enter / Space', action: 'Open from the trigger' }, { keys: 'Esc', action: 'Close and return focus' }],
    a11y: ['Focus moves into the popover and returns to the trigger on close.', 'aria-expanded and aria-controls on the trigger (Radix).'],
    fallback: 'Frosted CSS panel.',
  },
  {
    slug: 'magnifier',
    name: 'Magnifier',
    kind: 'component',
    summary: 'An optical magnifier for photos, maps and fine print.',
    problem: 'Zooming into a product photo or a map usually means leaving the page. The lens follows your pointer or finger, its rim compresses the edges like real glass, and the middle magnifies.',
    builtOn: 'Backdrop + Surface',
    registry: 'magnifier',
    usage: `import { Magnifier } from '@/components/glassui'

<Magnifier src="/watch.jpg" alt="Steel watch face" zoom={2.5} className="h-96" />`,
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
    slug: 'dock',
    name: 'Dock',
    kind: 'component',
    summary: 'Icons swell as the pointer passes and the shared glass stretches like a membrane.',
    problem: 'Launchers and tool palettes need big targets without wasting space. Items grow when you approach them, and the keyboard magnifies the focused item too.',
    builtOn: 'role="toolbar" with roving focus',
    registry: 'dock',
    usage: `import { Dock } from '@/components/glassui'

<Dock aria-label="Apps" items={[{ id: 'notes', label: 'Notes', icon: <NotesIcon />, onSelect: openNotes }]} />`,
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
    slug: 'skeleton',
    name: 'Skeleton',
    kind: 'component',
    summary: 'Loading states as frost: content waits under glass with a soft light passing through, then comes into focus.',
    problem: 'Shimmer skeletons are noisy and say nothing about what is coming. Skeleton keeps the real layout under a pane of frost with a slow wash of light, then melts the frost away as the content comes into focus.',
    builtOn: 'Surface + Motion',
    registry: 'skeleton',
    usage: `import { Skeleton, SkeletonBlock } from '@/components/glassui'

<Skeleton loading={isLoading}>
  <ProfileCard user={user} />
</Skeleton>

<SkeletonBlock className="h-3 w-40" />`,
    props: [
      { name: 'loading', type: 'boolean', description: 'Frosted while true; thaws when it turns false.' },
      { name: 'loadingLabel', type: 'string', default: "'Loading'", description: 'Announced while loading.' },
      { name: 'radius', type: 'number', default: '22', description: 'Corner radius of the ice.' },
      { name: 'SkeletonBlock', type: '{ className, radius }', description: 'A frosted placeholder line, avatar or card.' },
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
    slug: 'chart',
    name: 'Chart',
    kind: 'component',
    summary: 'A bar chart of glass tubes that fill with liquid and slosh when values change.',
    problem: 'Small dashboards need charts that are glanceable and accessible. Bars pour in when the chart is seen, every value is reachable by keyboard, and screen readers get a summary.',
    builtOn: 'a labelled list of focusable data points',
    registry: 'chart',
    usage: `import { Chart } from '@/components/glassui'

<Chart label="Focus hours" unit="h" data={[{ label: 'Mon', value: 2.5 }, { label: 'Tue', value: 3.2 }]} />`,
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
    slug: 'search',
    name: 'Search',
    kind: 'component',
    summary: 'A search field that grows into its results as one body of glass.',
    problem: 'Search usually opens a separate dropdown that pops in. Here the field itself grows down over its results on a spring and shuts over them again, so where the results came from is never in doubt. Chips narrow the search to one group.',
    builtOn: 'cmdk (combobox + listbox)',
    registry: 'search',
    usage: `import { Search } from '@/components/glassui'

<Search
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
    slug: 'select',
    name: 'Select',
    kind: 'component',
    summary: 'A select whose list swells out of its field as one body of glass, holds on by a neck that snaps, and closes the same way back.',
    problem: 'Dropdowns usually pop in from nowhere. Here the list grows out of the field you pressed, so it is obvious what it belongs to; the neck lets go as it settles, and closing plays the same motion backwards into the field. The chosen label blur-morphs into place.',
    builtOn: 'Radix Select + Surface + Motion',
    registry: 'select',
    usage: `import { Select } from '@/components/glassui'

<Select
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
    slug: 'scroll-edge',
    name: 'Scroll Edge',
    kind: 'component',
    summary: 'A scroll area whose content blurs and fades where it meets a floating bar, so the bar never sits on a hard line of text.',
    problem: 'Glass bars float over scrolling content, and where the two meet the content usually collides with the bar: half-cut lines of text under the glass. Apple’s answer is the scroll edge effect, and this is it: a progressive blur (four layers, each blurring more nearer the edge) plus an eased tint, so the content dissolves into the bar. It only appears once content is actually under the edge, ramping in over the first pixels of scroll, so at rest nothing is touched.',
    builtOn: 'CSS backdrop-filter with masks',
    registry: 'scroll-edge',
    usage: `import { ScrollEdge } from '@/components/glassui'

<div className="relative h-96">
  <ScrollEdge className="h-full" size={64} viewportClassName="pt-16">
    {messages}
  </ScrollEdge>
  <Toolbar className="absolute inset-x-0 top-3" />
</div>`,
    props: [
      { name: 'edges', type: "'top' | 'bottom' | 'both'", default: "'both'", description: 'Which edges get the effect.' },
      { name: 'size', type: 'number', default: '56', description: 'Height of the band, px. Match it to the bar over that edge.' },
      { name: 'variant', type: "'soft' | 'hard'", default: "'soft'", description: 'soft fades out for toolbars; hard adds a stronger tint for pinned headers with text at the edge.' },
      { name: 'tint', type: 'string', default: 'mist', description: 'Colour mixed into the band; use your page background.' },
      { name: 'viewportClassName', type: 'string', description: 'Classes for the scrolling element (padding so content starts below the bar).' },
      { name: 'aria-label', type: 'string', description: 'Names the scroll area as a region, e.g. "Messages".' },
    ],
    keyboard: [{ keys: 'Tab', action: 'Focus the scroll area' }, { keys: '↑ ↓ / Page Up / Page Down', action: 'Scroll' }],
    a11y: ['The scroll area is focusable with a visible focus ring, so it scrolls from the keyboard.', 'The bands are decorative and hidden from assistive tech.', 'Reduced transparency swaps the blur for a plain fade.'],
    fallback: 'Browsers without backdrop-filter get the eased tint fade alone.',
  },
  {
    slug: 'page-control',
    name: 'Page Control',
    kind: 'component',
    summary: 'Page dots where the current one is a pill that moves like a droplet, tracking a swipe exactly.',
    problem: 'Page dots usually jump from one to the next, and lag behind the swipe that moved them. Here the current page is a pill whose leading edge reaches for the next page first while the trailing edge follows, so it stretches and gathers like a drop. Given a swipe’s position it follows it frame for frame; press and drag across the dots to scrub through pages.',
    builtOn: 'Springs + Surface',
    registry: 'page-control',
    usage: `import { PageControl } from '@/components/glassui'

<PageControl
  aria-label="Photos"
  count={5}
  value={page}
  progress={scrollLeft / width}
  onValueChange={goTo}
/>`,
    props: [
      { name: 'count', type: 'number', description: 'How many pages. Best up to about ten.' },
      { name: 'value / defaultValue / onValueChange', type: 'number', description: 'Controlled or uncontrolled current page, from 0.' },
      { name: 'progress', type: 'number', description: 'The live page position during a swipe (e.g. 1.4). The pill follows it exactly.' },
      { name: 'aria-label', type: 'string', description: 'Name of what is being paged, e.g. "Photos".' },
      { name: 'glass', type: 'boolean', default: 'true', description: 'Sit on a small glass capsule, for use over images.' },
    ],
    keyboard: [{ keys: '← →', action: 'Previous or next page' }, { keys: 'Home / End', action: 'First or last page' }],
    a11y: ['Each dot is a button named "Page n of N"; the current one has aria-current.', 'One tab stop; arrow keys move between pages.', 'Reduced motion moves the pill without the stretch.'],
    fallback: 'A frosted CSS capsule.',
  },
  {
    slug: 'gauge',
    name: 'Gauge',
    kind: 'component',
    summary: 'A circular gauge that fills with a gradient or colour bands, with a glass bead riding the end of the fill.',
    problem: 'A value in a range reads best as a shape, but most gauges either snap to the new value or swing around it. This one follows Apple’s guidance: labelled endpoints, a gradient that says what the range means (or bands such as good, fair and poor), and the value written out in the middle. Changes travel on a calm, nearly critically damped spring, so the bead glides to the new value and settles without swinging.',
    builtOn: 'SVG + Surface + Number Roll',
    registry: 'gauge',
    usage: `import { Gauge } from '@/components/glassui'

<Gauge
  label="Air quality"
  value={42}
  max={200}
  segments={[
    { to: 50, color: '#2f8f6a', label: 'Good' },
    { to: 100, color: '#d9a42b', label: 'Fair' },
    { to: 200, color: '#c4452b', label: 'Poor' },
  ]}
/>`,
    props: [
      { name: 'value / min / max', type: 'number', default: '– / 0 / 100', description: 'The value and its range.' },
      { name: 'label', type: 'string', description: 'Accessible name and the caption under the value.' },
      { name: 'unit / format / formatValue', type: 'ReactNode / Intl.NumberFormatOptions / (v) => string', description: 'How the value is written, and what screen readers hear.' },
      { name: 'colors', type: 'string[]', description: 'Gradient along the arc, start to end.' },
      { name: 'segments', type: '{ to, color, label? }[]', description: 'Colour bands instead of a gradient; the current band’s label is shown and read out.' },
      { name: 'minLabel / maxLabel', type: 'ReactNode', description: 'Labels for the ends. Default the min and max.' },
      { name: 'size', type: 'number', default: '200', description: 'Width and height, px.' },
    ],
    a11y: ['role="meter" with value, range and a readable value text, including the band name.', 'The arc, bead and end labels are decorative; the meter carries the meaning.', 'Colour is never the only signal: the band name is written under the value.', 'Reduced motion moves the bead and digits without animation.'],
    fallback: 'A frosted CSS bead on the same arc.',
  },
  {
    slug: 'sheet',
    name: 'Sheet',
    kind: 'component',
    summary: 'A bottom sheet of glass with detents, a grabber and swipe to dismiss, that follows the finger and keeps the speed of a throw.',
    problem: 'Most web sheets slide on a fixed curve: drag them and they lag, let go and they forget how fast you flicked. This one follows Apple’s sheet guidance and the rules of good gestures: it tracks the finger exactly, gives like a rubber band past its largest height, and on release carries the speed of the throw to the detent that throw points at, or dismisses. At medium it floats inset with round corners and lets the page show through; pulled to large it widens to the edges and turns more opaque, for reading. Scrolling a medium sheet grows it to large first, as on iPhone.',
    builtOn: 'Radix Dialog + Surface',
    registry: 'sheet',
    usage: `import { Sheet, SheetTrigger, SheetContent, SheetClose } from '@/components/glassui'

<Sheet>
  <SheetTrigger asChild><Button>Show nearby places</Button></SheetTrigger>
  <SheetContent title="Nearby" detents={['medium', 'large']}>
    <PlaceList />
    <SheetClose asChild><Button>Done</Button></SheetClose>
  </SheetContent>
</Sheet>`,
    props: [
      { name: 'open / defaultOpen / onOpenChange', type: 'boolean / boolean / (open) => void', description: 'On Sheet: controlled or uncontrolled open state.' },
      { name: 'title / description', type: 'ReactNode', description: 'On SheetContent: the heading (also the accessible name) and an optional line under it.' },
      { name: 'detents', type: "('medium' | 'large' | number)[]", default: "['medium', 'large']", description: 'Heights it rests at, smallest first. A number below 1 is a fraction of the screen, above 1 a height in px.' },
      { name: 'initialDetent', type: 'number', default: '0', description: 'Which detent it opens at.' },
      { name: 'hideClose', type: 'boolean', description: 'Hide the close button; keep another way out, such as a Done button.' },
      { name: 'maxWidth', type: 'number', default: '640', description: 'Width cap on wide screens.' },
    ],
    keyboard: [{ keys: 'Esc', action: 'Close' }, { keys: '↑ / ↓ on the handle', action: 'Move to the next larger or smaller detent' }, { keys: 'Tab', action: 'Move through the sheet; focus stays inside while it is open' }],
    a11y: ['Dialog semantics from Radix: named by its title, focus trapped while open and returned on close.', 'The handle is a real button ("Resize sheet") so detents are reachable without dragging.', 'Always a way out besides dragging: Escape, the close button, or a tap on the dimmed page.', 'Reduced motion moves between detents without the spring.'],
    fallback: 'A frosted CSS sheet with the same detents and gestures.',
  },
  {
    slug: 'tab-bar',
    name: 'Tab Bar',
    kind: 'component',
    summary: 'A floating glass tab bar whose selection is a lens you can drag across the tabs, and that shrinks to the current tab while you scroll.',
    problem: 'A tab bar is pressed more than almost anything else, so it has to feel immediate and never get in the way. The selection is a solid lens at rest; press and drag across the tabs and it follows your finger as clear, magnifying glass, then settles solid on the tab you let go over. While the page scrolls down the bar shrinks to the current tab, the other tabs fading first and the glass gathering after, so nothing overlaps; scroll up, or tap it, and it opens again.',
    builtOn: 'Surface (lens inside glass)',
    registry: 'tab-bar',
    usage: `import { TabBar } from '@/components/glassui'

<TabBar
  aria-label="Main"
  value={tab}
  onValueChange={setTab}
  minimizeOnScroll
  items={[
    { value: 'home', label: 'Home', icon: <HomeIcon /> },
    { value: 'inbox', label: 'Inbox', icon: <InboxIcon />, badge: 3 },
  ]}
/>`,
    props: [
      { name: 'items', type: '{ value, label, icon, badge? }[]', description: 'The tabs. Keep to about five; labels are short nouns.' },
      { name: 'value / defaultValue / onValueChange', type: 'string', description: 'Controlled or uncontrolled current tab.' },
      { name: 'aria-label', type: 'string', description: 'Name of the navigation, e.g. "Main".' },
      { name: 'minimizeOnScroll', type: 'boolean | RefObject<HTMLElement>', default: 'false', description: 'Shrink to the current tab while scrolling down. true watches the window; a ref watches that element.' },
    ],
    keyboard: [{ keys: '← →', action: 'Move to the previous or next tab (wraps)' }, { keys: 'Home / End', action: 'First or last tab' }],
    a11y: ['A named navigation landmark; the current tab has aria-current="page".', 'One tab stop with arrow keys between tabs.', 'A badge is the tab’s description (“Inbox”, then “3 new”), so the name matches the visible label and the count is never colour alone.', 'Tabs hidden while minimized are hidden from assistive tech too; reduced motion drops the lens glide.'],
    fallback: 'A frosted CSS capsule with a solid selection.',
  },
  {
    slug: 'context-menu',
    name: 'Context Menu',
    kind: 'component',
    summary: 'Right-click or touch and hold: the item lifts out of the page, everything behind it blurs, and the menu grows out of the point you pressed.',
    problem: 'A context menu is about one thing, the item under your finger, but most menus just appear in a corner and leave the page as busy as it was. Following Apple’s context menu guidance, the item lifts slightly with a soft shadow while the page behind it blurs and dims, so it is clear what the actions apply to. The menu’s glass grows out of the exact point you pressed and folds back into it, quicker, when you choose or dismiss. Destructive rows can ask for a second press.',
    builtOn: 'Radix Context Menu + Surface',
    registry: 'context-menu',
    usage: `import { ContextMenu } from '@/components/glassui'

<ContextMenu
  items={[
    { label: 'Copy', shortcut: '⌘C', onSelect: copy },
    { label: 'Share…', onSelect: share },
    { type: 'separator' },
    { label: 'Delete', destructive: true, confirm: 'Delete this photo?', onSelect: remove },
  ]}
>
  <Photo tabIndex={0} />
</ContextMenu>`,
    props: [
      { name: 'items', type: 'Menu items (label, icon, shortcut, onSelect, destructive, confirm, disabled; separators and labels)', description: 'The same rows as Menu.' },
      { name: 'children', type: 'ReactNode', description: 'The element people right-click or long-press. Make it focusable so the keyboard can open the menu.' },
      { name: 'preview', type: 'ReactNode | false', description: 'What lifts out while the menu is open. Default a copy of children; false for no lift.' },
      { name: 'disabled', type: 'boolean', description: 'Turn the menu off.' },
    ],
    keyboard: [{ keys: 'Menu key / Shift+F10', action: 'Open on the focused item' }, { keys: '↑ ↓', action: 'Move through actions (wraps)' }, { keys: 'Type', action: 'Jump to an action by its first letters' }, { keys: 'Enter', action: 'Run the action' }, { keys: 'Esc', action: 'Close' }],
    a11y: ['Menu semantics, typeahead and focus handling from Radix Context Menu.', 'Opens from the keyboard on a focused item; touch and hold works on touch screens.', 'The lifted copy is decorative and inert; the original stays in place for assistive tech.', 'Every action here should also be reachable another way: context menus are shortcuts, never the only path.'],
    fallback: 'A frosted CSS menu; the lift and blur still apply.',
  },
  {
    slug: 'island',
    name: 'Island',
    kind: 'component',
    summary: 'A Dynamic Island of black glass for live activities: compact, minimal and expanded, with a second activity that splits off as its own bubble.',
    problem: 'A live activity (a timer, a delivery, a call) needs to stay visible without taking over the page, and to open up when someone wants more. The island follows Apple’s Live Activity rules: compact shows a leading and a trailing piece of live information; touch and hold expands it, and those two pieces travel to the top corners instead of disappearing while the island grows to fit what is below them; minimal shrinks it to a circle that still shows live data; a second activity separates from it like a drop. An important update can expand it for a moment, then it settles back.',
    builtOn: 'Surface (blob union for the detached bubble)',
    registry: 'island',
    usage: `import { Island } from '@/components/glassui'

<Island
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
    slug: 'stepper',
    name: 'Stepper',
    kind: 'component',
    summary: 'A stepper on one capsule of glass that leans toward the side you press, with digits that roll and a bump at its limits.',
    problem: 'Steppers usually give no sign they did anything until the number changes, and nothing at all at their limits. Here a press pushes the glass toward that side, holding repeats faster and faster, and at the minimum or maximum the glass gives a small elastic bump so you know you hit the end. The value rolls digit by digit, so a change of ten reads differently from a change of one.',
    builtOn: 'Surface + Number Roll',
    registry: 'stepper',
    usage: `import { Stepper } from '@/components/glassui'

<Stepper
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
    slug: 'menu',
    name: 'Menu',
    kind: 'component',
    summary: 'A menu button whose own glass grows into the menu, then shrinks back into the button when you are done.',
    problem: 'Most menus appear as a second box next to the button, so the eye has to work out what opened what. Here the button itself becomes the menu: its edges travel out to the menu’s edges, the corner nearest the button stays pinned, and the label fades as the actions rise in. Closing is quicker and folds straight back into the button, so dismissing never feels like waiting.',
    builtOn: 'Radix Dropdown Menu + Surface',
    registry: 'menu',
    usage: `import { Menu } from '@/components/glassui'

<Menu
  aria-label="More actions"
  items={[
    { label: 'Duplicate', shortcut: '⌘D', onSelect: duplicate },
    { label: 'Share…', onSelect: share },
    { type: 'separator' },
    { label: 'Delete', destructive: true, confirm: 'Delete this note?', onSelect: remove },
  ]}
>
  <MoreIcon />
</Menu>`,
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

// Foundations first, then every component in alphabetical order: the sidebar, the index, the
// prev/next links and llms.txt all follow this order.
export const docs: DocEntry[] = [...entries].sort((a, b) =>
  a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'foundation' ? -1 : 1,
)

export const docBySlug = (slug: string) => docs.find((d) => d.slug === slug)
