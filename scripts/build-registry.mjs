// Writes registry.json for the shadcn CLI. Run `pnpm registry` (sets the site URL from
// NEXT_PUBLIC_SITE_URL so registry dependencies resolve to your deployment).
import { writeFileSync } from 'node:fs'

if (!process.env.NEXT_PUBLIC_SITE_URL && !process.env.REGISTRY_LOCAL) {
  console.error('Set NEXT_PUBLIC_SITE_URL to the URL that will serve /r/*.json (or REGISTRY_LOCAL=1 for local testing).')
  process.exit(1)
}
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100').replace(/\/$/, '')
const base = 'src/registry/meniscus'

// The shadcn CLI rewrites JSX `asChild` into `render` for Base UI projects, which breaks Radix
// primitives. Registry code must spread `{...slot}` instead; fail loudly if a literal one sneaks in.
import { readdirSync, readFileSync } from 'node:fs'
for (const f of readdirSync(`${base}/ui`)) {
  const src = readFileSync(`${base}/ui/${f}`, 'utf8')
  const bad = src.split('\n').findIndex((l) => /<[A-Z][\w.]*[^<>]*\sasChild(\s|>|$)/.test(l) || /^\s+asChild$/.test(l))
  if (bad !== -1) { console.error(`${f}:${bad + 1} uses a JSX asChild attribute; use {...slot} instead.`); process.exit(1) }
}
const target = (p) => `components/meniscus/${p}`
const file = (p, type) => ({ path: `${base}/${p}`, type, target: target(p) })

const coreFiles = [
  file('lib/utils.ts', 'registry:lib'),
  ...['springs', 'materials', 'capabilities', 'contrast', 'shader', 'renderer', 'scenes'].map((n) => file(`lib/glass/${n}.ts`, 'registry:lib')),
  file('hooks/use-glass-motion.ts', 'registry:hook'),
  file('hooks/use-pour.ts', 'registry:hook'),
  file('ui/glass-provider.tsx', 'registry:component'),
  file('ui/glass-surface.tsx', 'registry:component'),
  file('ui/glass-backdrop.tsx', 'registry:component'),
  file('styles/meniscus.css', 'registry:file'),
]

const components = [
  ['glass-bar', 'Glass Bar', 'A navigation bar that stays readable over anything (adaptive tint).', []],
  ['liquid-slider', 'Liquid Slider', 'Slider with a liquid meniscus fill and a glass bead thumb.', ['@radix-ui/react-slider']],
  ['droplet-segmented', 'Droplet Segmented Control', 'Segmented control whose selection is a stretching droplet.', ['@radix-ui/react-toggle-group']],
  ['bead-switch', 'Bead Switch', 'Switch with a rolling glass bead and liquid fill.', ['@radix-ui/react-switch']],
  ['merge-toasts', 'Merge Toasts', 'Notifications that slide in and merge into one stack; types, promise, positions.', ['motion']],
  ['lens-picker', 'Lens Picker', 'Wheel picker with a magnifying glass lens.', []],
  ['liquid-progress', 'Liquid Progress', 'Liquid progress bar and ring.', []],
  ['command-palette', 'Command Palette', '⌘K palette that condenses out of a bead.', ['cmdk', '@radix-ui/react-dialog', '@radix-ui/react-visually-hidden']],
  ['glass-card', 'Glass Card', 'Frosted content card with adaptive text contrast.', []],
  ['pour-dialog', 'Pour Dialog', 'Dialog that pours out of its trigger.', ['@radix-ui/react-dialog']],
  ['glass-button', 'Glass Button', 'Solid glass button that swells into a lens when pressed; async onAction with morphing labels.', ['motion']],
  ['glass-input', 'Glass Input', 'Text field whose frost clears on focus; floating label, hint, error.', []],
  ['bubble-checkbox', 'Bubble Checkbox', 'Glass checkbox that floods with colour on a spring; supports indeterminate.', ['@radix-ui/react-checkbox', 'motion']],
  ['glass-tooltip', 'Glass Tooltip', 'Tooltip lens that condenses from its trigger.', ['@radix-ui/react-tooltip']],
  ['glass-popover', 'Glass Popover', 'Popover that pours out of its trigger.', ['@radix-ui/react-popover']],
  ['magnifier-lens', 'Magnifier Lens', 'Optical magnifier for images and scenes, keyboard-movable.', []],
  ['glass-dock', 'Glass Dock', 'Magnifying dock toolbar with roving focus.', []],
  ['thaw-skeleton', 'Thaw Skeleton', 'Frost loading state that melts away when content arrives.', ['motion']],
  ['number-roll', 'Number Roll', 'Rolling digits on springs with motion blur.', []],
  ['liquid-chart', 'Liquid Chart', 'Accessible bar chart of liquid-filled glass tubes.', []],
  ['glass-search', 'Glass Search', 'Search field that grows into its results as one body of glass.', ['cmdk']],
]

const items = [
  {
    name: 'glass-core',
    type: 'registry:lib',
    title: 'Meniscus glass core',
    description: 'Shared WebGL2 renderer, lens shader, springs, materials, GlassProvider, GlassSurface and GlassBackdrop.',
    dependencies: ['@radix-ui/react-slot', 'clsx', 'tailwind-merge'],
    files: coreFiles,
  },
  ...components.map(([name, title, description, deps]) => ({
    name,
    type: 'registry:component',
    title,
    description,
    dependencies: deps,
    registryDependencies: [`${SITE}/r/glass-core.json`],
    files: [file(`ui/${name}.tsx`, 'registry:component')],
  })),
  {
    name: 'meniscus',
    type: 'registry:component',
    title: 'Meniscus (everything)',
    description: 'The glass core and all twenty components, plus an index for one-line imports.',
    registryDependencies: [`${SITE}/r/glass-core.json`, ...components.map(([n]) => `${SITE}/r/${n}.json`)],
    files: [file('index.ts', 'registry:lib')],
  },
]

writeFileSync('registry.json', JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'meniscus', homepage: SITE, items }, null, 2) + '\n')
console.log(`registry.json written with ${items.length} items for ${SITE}`)
