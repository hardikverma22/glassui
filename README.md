<div align="center">

# Meniscus

**Liquid glass components for React that you can actually read through.**

Real refraction drawn by one shared WebGL2 renderer, physics instead of timelines, and contrast that holds over any background. Install with the shadcn CLI and own every line.

[![MIT license](https://img.shields.io/badge/license-MIT-2f6f96?style=flat-square)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-1f2a33?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-1f2a33?style=flat-square&logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com)
[![shadcn registry](https://img.shields.io/badge/shadcn-registry-1f2a33?style=flat-square)](https://ui.shadcn.com/docs/registry)
[![CI](https://github.com/hardikverma22/meniscus/actions/workflows/ci.yml/badge.svg)](https://github.com/hardikverma22/meniscus/actions/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/tests-281%20passing-2f6f96?style=flat-square)](#quality)
[![Core size](https://img.shields.io/badge/core-12.3%20kB%20gzip-2f6f96?style=flat-square)](#performance)

<br />

<img src=".github/assets/hero.jpg" alt="Meniscus home page: the headline 'Glass you can read through.' above the Still focus app, built from glass components over a soft morning sky" width="100%" />

</div>

<br />

## Feel it

<table>
  <tr>
    <td width="50%"><img src=".github/assets/segmented.gif" alt="Segmented control: the solid selection turns into a clear lens when pressed, magnifies the labels it passes, stretches to the next option and settles back to solid" /><br /><sub><b>Droplet Segmented Control</b>: solid at rest, a lens under your finger.</sub></td>
    <td width="50%"><img src=".github/assets/pour.gif" alt="Dialog pours out of the Open settings button as liquid glass and drains back into it" /><br /><sub><b>Pour Dialog</b>: opens from the button you pressed, drains back into it.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/magnifier.gif" alt="A glass magnifier lens follows the pointer across a lake scene, magnifying the middle and compressing the rim" /><br /><sub><b>Magnifier Lens</b>: optical zoom with a real refracting rim.</sub></td>
    <td width="50%"><img src=".github/assets/dock.gif" alt="A dock whose icons swell as the pointer sweeps across, with the glass body stretching around them" /><br /><sub><b>Glass Dock</b>: icons swell on springs, the glass stretches like a membrane.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src=".github/assets/toasts.gif" alt="New notifications rise into the stack and merge into one counted glass body" width="60%" /><br /><sub><b>Merge Toasts</b>: notifications melt into one stack instead of piling up.</sub></td>
  </tr>
</table>

## Why Meniscus

Most "glass" on the web is `backdrop-filter: blur()`: frosted plastic that never bends light, and text that becomes unreadable over a busy photo. Meniscus treats glass as an optical material and an accessibility problem at the same time.

| | CSS `backdrop-filter` | SVG displacement maps | **Meniscus** |
|---|:---:|:---:|:---:|
| Bends what is behind it | ✗ | static shapes only | ✓ every frame |
| Shapes melt into each other (droplets, necks, pours) | ✗ | ✗ | ✓ |
| Rim light, specular, dispersion, soft shadow | ✗ | ✗ | ✓ |
| Text tint adapts to keep WCAG AA contrast | ✗ | ✗ | ✓ worst-case sampling |
| Works in every browser | ✓ | Chromium only | ✓ with CSS fallback |
| Respects reduced motion / transparency / contrast | manual | manual | ✓ built in |

## Quick start

> Requires React 19, Tailwind CSS v4 and a project set up for shadcn (`npx shadcn@latest init`).

**1. Add the kit** (or a single component, see the table below):

```bash
npx shadcn@latest add https://<your-meniscus-host>/r/meniscus.json
```

**2. Import the stylesheet once** (fallbacks, solid mode and adaptive ink colours):

```css
/* app/globals.css */
@import "tailwindcss";
@import "../components/meniscus/styles/meniscus.css";
```

**3. Give the glass something to bend:**

```tsx
import { GlassBackdrop, GlassButton, LiquidSlider } from '@/components/meniscus'

export function Hero() {
  return (
    <GlassBackdrop scene="sky" className="grid min-h-[70vh] place-items-center gap-6">
      <GlassButton variant="tinted">Start focusing</GlassButton>
      <LiquidSlider aria-label="Volume" defaultValue={[60]} className="w-72" />
    </GlassBackdrop>
  )
}
```

The source lands in `components/meniscus/`. Read it, change it, keep it.

## Components

Every component is a proven accessible primitive with glass layered on top. The glass canvas is `aria-hidden`, so focus, roles and events always stay on your element.

| Component | What it solves | Built on |
|---|---|---|
| **Glass Surface** | Turn any element into refracting glass (`asChild`, materials, custom shapes) | WebGL2 + Radix Slot |
| **Glass Backdrop** | The scene glass bends: animated scenes, your own canvas drawing or an image | Canvas2D |
| **Glass Button** | Presses swell the glass into a lens; variants, sizes, loading | `<button>` |
| **Glass Input** | Frost clears on focus; floating label, hint, error, clear button | `<input>` + `<label>` |
| **Glass Bar** | Navigation that stays readable over photos as you scroll | `<nav>` + adaptive tint |
| **Glass Card** | Frosted content surface with readable text and an optional tilt | GlassSurface |
| **Liquid Slider** | A meniscus fill that leans as you drag; the bead opens into a lens | Radix Slider |
| **Droplet Segmented** | A droplet that stretches to the new option, necks and snaps | Radix Toggle Group |
| **Bead Switch** | A bead rolls across and liquid fills the track | Radix Switch |
| **Bubble Checkbox** | Pops flat as liquid rises and the mark draws itself; mixed state | Radix Checkbox |
| **Lens Picker** | Wheel picker with a cylindrical lens over the chosen value | `role="spinbutton"` |
| **Liquid Progress** | Liquid climbs a glass tube or ring and sloshes on jumps | `role="progressbar"` |
| **Number Roll** | Digits roll on springs with motion blur | `Intl.NumberFormat` |
| **Liquid Chart** | Bar chart of liquid-filled tubes with a spoken summary | `role="group"` + buttons |
| **Merge Toasts** | Notifications merge into one counted stack | ARIA live region |
| **Glass Tooltip** | A small lens that condenses from its trigger's edge | Radix Tooltip |
| **Glass Popover** | A surface that pours out of its button | Radix Popover |
| **Pour Dialog** | A modal that pours from its trigger and drains back | Radix Dialog |
| **Command Palette** | ⌘K: a bead drops and spreads into the palette | cmdk + Radix Dialog |
| **Magnifier Lens** | Optical zoom for photos, maps and fine print; keyboard-driven | GlassBackdrop |
| **Glass Dock** | Magnifying toolbar with roving focus | `role="toolbar"` |
| **Thaw Skeleton** | Loading as frost that thaws from the edges | GlassSurface + mask |

Install any one of them on its own:

```bash
npx shadcn@latest add https://<your-meniscus-host>/r/liquid-slider.json
```

Each pulls in `glass-core` (the engine) automatically.

## How it works

```mermaid
flowchart LR
  subgraph Page
    B[GlassBackdrop<br/>scene · canvas · image] -->|texture| R
    S1[GlassSurface] --> R
    S2[GlassSurface] --> R
    S3[Component springs] -->|tickers| R
  end
  R[Renderer<br/>one WebGL2 context<br/>one rAF loop] -->|lens shader| C1[surface canvas]
  R --> C2[surface canvas]
  R -.->|sleeps when nothing moves| R
```

- **Shapes.** Each surface is a signed-distance rounded box. A second box can be smooth-unioned in, which is how droplets stretch, necks thin and snap, and dialogs pour.
- **Optics.** A curved bevel pulls the backdrop toward the centre at the rim and the plateau magnifies slightly, like a thick lens. Optional per-channel dispersion, mip-based frost.
- **Light.** A fresnel rim that faces the light, bevel specular, a pointer glow, a soft contact shadow.
- **Glass on glass.** A surface can provide itself as a backdrop (`provideBackdrop`), so a lens can bend the track it sits in.
- **Motion.** Closed-form damped springs: frame-rate independent, interruptible, never explode on a long frame. Controls are **solid at rest and turn into a clear, larger lens while pressed or moving**.
- **Resilient.** If the GPU drops the WebGL context, every surface falls back to CSS glass and returns when the context is restored.
- **One context, one loop.** Every surface is drawn by a single WebGL2 context and copied into its own 2D canvas, so pages never hit the browser's context limit. A surface redraws only when its shape, backdrop or light changes, frosted glass refreshes from animated scenes at about 8 Hz, and the loop stops completely at rest.

## Accessibility

Meniscus is built so that glass never costs anyone the ability to use the interface.

- **Behaviour from proven primitives**: Radix and cmdk handle keyboard support, focus management and ARIA. Glass is decoration.
- **Adaptive tint**: surfaces that carry text (buttons, inputs, cards, bars, dialogs, popovers, the palette, toasts, segmented controls) sample what is behind them, take the *worst* sample rather than the average, and raise the tint until ink reaches **4.5:1** (`data-ink="dark|light"`, `--mn-ink`). Over images the engine cannot read, it assumes a mid-tone and errs on the safe side.
- **Non-text contrast**: tracks, borders and indicators meet **3:1** (WCAG 1.4.11).
- **User settings are respected automatically**:

| Setting | Result |
|---|---|
| `prefers-reduced-motion` | Springs jump to rest, scenes stop, no wobble |
| `prefers-reduced-transparency` | Solid surfaces |
| `prefers-contrast: more` | Solid surfaces with stronger borders |
| `forced-colors` | System colours |
| No WebGL2 | Frosted CSS glass, never a blank box |

- **Every component is keyboard-complete**, and the docs list its keyboard map and ARIA.

## Performance

Measured on an Apple M4 Pro (Chromium, Metal), 1440×900 at 2× DPR, home page with **46 glass surfaces** over an animated sky:

| Metric | Result |
|---|---|
| Frame rate | **60 fps** |
| Engine cost per frame | **0.5 ms median · 1.3 ms p95** |
| WebGL contexts | **1** per page, regardless of surface count |
| At rest | **0** frames scheduled (verified by test) |
| Core (engine + Surface + Backdrop + Provider) | **12.3 kB** gzip |
| Everything (core + 20 components) | **30.6 kB** gzip, excluding Radix and cmdk |

## Make it yours

Every colour the components use is a CSS variable with a sensible default in `meniscus.css`:

```css
:root {
  --mn-ink: #1f2a33;          /* text on glass (adaptive surfaces switch it to white when needed) */
  --mn-ink-muted: #4a5864;
  --mn-accent: #2f6f96;        /* liquid fills, tinted glass */
  --mn-focus: #2f6f96;         /* focus rings */
  --mn-font-display: inherit;  /* headings inside components */
}
```

```tsx
// Materials: 'clear' | 'frosted' | 'tinted' | 'dark', or tune every parameter
<GlassSurface material={{ base: 'clear', refraction: 32, bevel: 20, magnify: 1.12, chroma: 0.2 }} />

// Motion: 'snappy' | 'liquid' | 'gentle' | 'viscous'
<GlassProvider material="frosted" motion="gentle">{children}</GlassProvider>

// Your own scene: any Canvas2D drawing becomes a backdrop the glass bends
<GlassBackdrop scene={{ animated: true, fps: 30, draw: (ctx, w, h, t) => { /* … */ } }} />
```

The **Glass Tuner** page lets you drag every parameter live and copy the props.

## Still, the demo app

<img src=".github/assets/still.jpg" alt="Still: a focus timer with a liquid progress ring, droplet session selector, sound mixer with liquid sliders and a task list, all in glass over a sky scene" width="100%" />

**Still** is a focus timer built entirely from Meniscus: a liquid ring timer, droplet session switcher, a sound mixer with synthesised rain, café, waves and fire (Web Audio, no files), a task list with bubble checkboxes, a pour-out settings dialog with a lens picker, merge toasts and a ⌘K palette. It saves to `localStorage` and lives at `/app`.

## Run the site locally

```bash
git clone https://github.com/hardikverma22/meniscus && cd meniscus
pnpm install
pnpm dev                 # docs, gallery, tuner and Still at http://localhost:3000
```

| Script | |
|---|---|
| `pnpm build` | Production build |
| `pnpm registry` | Writes `registry.json` and `public/r/*.json` for `NEXT_PUBLIC_SITE_URL` (required) |
| `pnpm registry:local` | Same, pointing at `http://localhost:3100` for local install tests |
| `pnpm test` | Unit tests: springs, contrast, materials, toast store |
| `pnpm test:e2e` | Playwright: smoke, axe, keyboard, components, engine, fallback |

## Quality

**267 Playwright tests and 14 unit tests, all passing**, across Chromium on the GPU, Chromium with WebGL disabled, reduced motion, a Pixel 7 viewport, Firefox and WebKit:

- every page loads with zero console errors and every surface resolves to a rendering tier
- axe finds no serious or critical WCAG 2.2 AA violations
- keyboard maps for every interactive component, focus trapping and focus return
- the engine draws real pixels, uses one context and stops when idle
- without WebGL every surface falls back to CSS glass and the app still works

The registry is tested end to end: a fresh Next.js app (shadcn's default Base UI style) installs the kit with the shadcn CLI, typechecks, builds and renders with only the kit's own CSS. CI runs the same checks on every push ([workflow](.github/workflows/ci.yml)).

## Credits

Inspired by Apple's Liquid Glass and by [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass), whose shared-renderer architecture showed what the web can do. Meniscus is an independent implementation with its own engine, shader, components and design. Behaviour by [Radix UI](https://www.radix-ui.com) and [cmdk](https://cmdk.paco.me).

## License

[MIT](./LICENSE)
