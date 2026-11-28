import { docs, SITE as CONFIGURED, SITE_TOKEN } from '@/lib/docs'


export function GET(req: Request) {
  const SITE = CONFIGURED === SITE_TOKEN ? new URL(req.url).origin : CONFIGURED
  const lines = [
    '# Meniscus',
    '',
    '> Accessible liquid glass components for React 19 + Tailwind v4. Real refraction drawn by one shared WebGL2 renderer, spring physics, CSS fallbacks. Install with the shadcn CLI; code lands in components/meniscus.',
    '',
    '## Rules for using Meniscus well',
    '- Glass bends a GlassBackdrop. Put glass over a GlassBackdrop (scene="sky" | "lake" | "rain" | "stage", a custom draw function, or src image) to get refraction.',
    '- Every component keeps its accessible primitive (Radix/cmdk). Always pass an accessible name (aria-label or a <label>).',
    '- Use GlassSurface asChild to put glass on your own button or link; do not wrap interactive elements in a div with onClick.',
    '- Use adaptive on surfaces that hold text over changing backgrounds (GlassCard and GlassBar do this by default).',
    '- Import components/meniscus/styles/meniscus.css once.',
    '',
    '## Install',
    `- Everything: npx shadcn@latest add ${SITE}/r/meniscus.json`,
    '',
    '## Components',
    ...docs.flatMap((d) => [
      '',
      `### ${d.name}`,
      d.summary,
      `Install: npx shadcn@latest add ${SITE}/r/${d.registry}.json`,
      `Built on: ${d.builtOn}`,
      'Props:',
      ...d.props.map((p) => `- ${p.name}: ${p.type}${p.default ? ` (default ${p.default})` : ''}. ${p.description}`),
      'Usage:',
      '```tsx',
      d.usage,
      '```',
    ]),
  ]
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
