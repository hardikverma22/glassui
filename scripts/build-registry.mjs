// Writes registry.json for the shadcn CLI, then (with --shadcn) builds public/r/*.json.
// The site URL comes from NEXT_PUBLIC_SITE_URL, or Vercel's production URL when deployed there,
// so registry dependencies resolve to your deployment. REGISTRY_LOCAL=1 targets localhost:3100.
// --optional: skip quietly (keeping the committed files) when no URL is known, e.g. a plain local build.
import { writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''
const known = process.env.NEXT_PUBLIC_SITE_URL || vercel
if (!known && !process.env.REGISTRY_LOCAL) {
  if (process.argv.includes('--optional')) { console.log('registry: no site URL set, keeping the committed public/r files.'); process.exit(0) }
  console.error('Set NEXT_PUBLIC_SITE_URL to the URL that will serve /r/*.json (or REGISTRY_LOCAL=1 for local testing).')
  process.exit(1)
}
const SITE = (known || 'http://localhost:3100').replace(/\/$/, '')
const base = 'src/registry/glassui'

// The shadcn CLI rewrites JSX `asChild` into `render` for Base UI projects, which breaks Radix
// primitives. Registry code must spread `{...slot}` instead; fail loudly if a literal one sneaks in.
import { readdirSync, readFileSync } from 'node:fs'
for (const f of readdirSync(`${base}/ui`)) {
  const src = readFileSync(`${base}/ui/${f}`, 'utf8')
  const bad = src.split('\n').findIndex((l) => /<[A-Z][\w.]*[^<>]*\sasChild(\s|>|$)/.test(l) || /^\s+asChild$/.test(l))
  if (bad !== -1) { console.error(`${f}:${bad + 1} uses a JSX asChild attribute; use {...slot} instead.`); process.exit(1) }
}
const target = (p) => `components/glassui/${p}`
const file = (p, type) => ({ path: `${base}/${p}`, type, target: target(p) })

const coreFiles = [
  file('lib/utils.ts', 'registry:lib'),
  ...['springs', 'materials', 'capabilities', 'contrast', 'shader', 'renderer', 'scenes', 'dom-snapshot'].map((n) => file(`lib/glass/${n}.ts`, 'registry:lib')),
  file('hooks/use-glass-motion.ts', 'registry:hook'),
  file('hooks/use-pour.ts', 'registry:hook'),
  file('ui/glass-provider.tsx', 'registry:component'),
  file('ui/surface.tsx', 'registry:component'),
  file('ui/backdrop.tsx', 'registry:component'),
  file('styles/glassui.css', 'registry:file'),
]

const components = [
  ['navbar', 'Navbar', 'A navigation bar that stays readable over anything (adaptive tint).', []],
  ['slider', 'Slider', 'Slider with a liquid fill and a glass pill thumb that opens into a lens.', ['@radix-ui/react-slider']],
  ['tabs', 'Tabs', 'Tabs whose selection is a stretching droplet.', ['@radix-ui/react-toggle-group']],
  ['switch', 'Switch', 'Switch with a rolling glass bead and liquid fill.', ['@radix-ui/react-switch']],
  ['toast', 'Toast', 'Notifications that slide in and merge into one stack; types, promise, positions.', ['motion']],
  ['picker', 'Picker', 'Wheel picker with a magnifying glass lens.', []],
  ['progress', 'Progress', 'Liquid progress bar and ring.', []],
  ['command-palette', 'Command Palette', '⌘K palette that condenses out of a bead.', ['cmdk', '@radix-ui/react-dialog', '@radix-ui/react-visually-hidden']],
  ['card', 'Card', 'Frosted content card with adaptive text contrast.', []],
  ['dialog', 'Dialog', 'Dialog that pours out of its trigger.', ['@radix-ui/react-dialog']],
  ['button', 'Button', 'Solid glass button that swells into a lens when pressed; async onAction with morphing labels.', ['motion']],
  ['input', 'Input', 'Text field whose frost clears on focus; floating label, hint, error.', []],
  ['checkbox', 'Checkbox', 'Glass checkbox that floods with colour on a spring; supports indeterminate.', ['@radix-ui/react-checkbox', 'motion']],
  ['tooltip', 'Tooltip', 'Tooltip lens that condenses from its trigger.', ['@radix-ui/react-tooltip']],
  ['popover', 'Popover', 'Popover that pours out of its trigger.', ['@radix-ui/react-popover']],
  ['magnifier', 'Magnifier', 'Optical magnifier for images and scenes, keyboard-movable.', []],
  ['dock', 'Dock', 'Magnifying dock toolbar with roving focus.', []],
  ['skeleton', 'Skeleton', 'Frost loading state that melts away when content arrives.', ['motion']],
  ['number-roll', 'Number Roll', 'Rolling digits on springs with motion blur.', []],
  ['chart', 'Chart', 'Accessible bar chart of liquid-filled glass tubes.', []],
  ['search', 'Search', 'Search field that grows into its results as one body of glass.', ['cmdk']],
  ['select', 'Select', 'Select whose list swells out of its field as one body of glass and snaps free.', ['@radix-ui/react-select', 'motion']],
  ['scroll-edge', 'Scroll Edge', 'Scroll area whose content blurs and fades progressively under a floating bar.', []],
  ['page-control', 'Page Control', 'Page dots whose current pill moves like a droplet and tracks swipes exactly.', []],
  ['gauge', 'Gauge', 'Circular gauge with a gradient or banded arc and a glass bead riding the fill.', [], ['number-roll']],
  ['sheet', 'Sheet', 'Bottom sheet of glass with detents, a grabber, rubber band and velocity-aware swipe to dismiss.', ['@radix-ui/react-dialog']],
  ['tab-bar', 'Tab Bar', 'Floating glass tab bar with a draggable lens selection that minimizes on scroll.', []],
  ['context-menu', 'Context Menu', 'Context menu that lifts the item, blurs the page and grows its glass from the press point.', ['@radix-ui/react-context-menu', 'motion'], ['menu']],
  ['island', 'Island', 'A Dynamic Island of black glass: compact, minimal and expanded presentations, a detached second activity, and alerts.', []],
  ['stepper', 'Stepper', 'Stepper on one capsule of glass that leans toward the side you press, with rolling digits and hold-to-repeat.', [], ['number-roll']],
  ['menu', 'Menu', 'Menu button whose glass grows into the menu and shrinks back into the button.', ['@radix-ui/react-dropdown-menu', 'motion']],
]

const items = [
  {
    name: 'glass-core',
    type: 'registry:lib',
    title: 'Glass UI glass core',
    description: 'Shared WebGL2 renderer, lens shader, springs, materials, GlassProvider, Surface and Backdrop.',
    dependencies: ['@radix-ui/react-slot', 'clsx', 'tailwind-merge'],
    files: coreFiles,
  },
  // A fifth entry lists other components this one imports, so the CLI installs them too.
  ...[...components].sort((a, b) => a[1].localeCompare(b[1])).map(([name, title, description, deps, uses = []]) => ({
    name,
    type: 'registry:component',
    title,
    description,
    dependencies: deps,
    registryDependencies: [`${SITE}/r/glass-core.json`, ...uses.map((n) => `${SITE}/r/${n}.json`)],
    files: [file(`ui/${name}.tsx`, 'registry:component')],
  })),
  {
    name: 'glassui',
    type: 'registry:component',
    title: 'Glass UI (everything)',
    description: 'The glass core and all twenty-two components, plus an index for one-line imports.',
    registryDependencies: [`${SITE}/r/glass-core.json`, ...[...components].sort((a, b) => a[1].localeCompare(b[1])).map(([n]) => `${SITE}/r/${n}.json`)],
    files: [file('index.ts', 'registry:lib')],
  },
]

writeFileSync('registry.json', JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'glassui', homepage: SITE, items }, null, 2) + '\n')
console.log(`registry.json written with ${items.length} items for ${SITE}`)
if (process.argv.includes('--shadcn')) execSync('npx shadcn build', { stdio: 'inherit' })
