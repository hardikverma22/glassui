<div align="center">

# Glass UI

**Liquid glass components for React that you can actually read through.**

Real refraction from one shared WebGL2 renderer, glass that bends the page it sits on, motion that settles like liquid, and text contrast that adapts to whatever is behind it. Thirty-one accessible components, installed with the shadcn CLI, so you own every line.

[![MIT license](https://img.shields.io/badge/license-MIT-2f6f96?style=flat-square)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-1f2a33?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-1f2a33?style=flat-square&logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com)
[![shadcn registry](https://img.shields.io/badge/shadcn-registry-1f2a33?style=flat-square)](https://ui.shadcn.com/docs/registry)

<br />

<img src=".github/assets/segmented.gif" alt="Tabs: the solid selection becomes a clear glass lens while pressed, glides to the new option and settles back to solid" width="72%" />

<br /><br />

<img src=".github/assets/hero.jpg" alt="Glass UI home page: the headline 'Glass you can read through.' above a line of copy and two actions, on soft colour" width="100%" />

</div>

<br />

## Feel it

<table>
  <tr>
    <td width="50%"><img src=".github/assets/segmented.gif" alt="Tabs: the solid selection turns into a clear lens when pressed, magnifies the labels it passes, stretches to the next option and settles back to solid" /><br /><sub><b>Tabs</b>: solid at rest, a lens under your finger.</sub></td>
    <td width="50%"><img src=".github/assets/pour.gif" alt="Dialog pours out of the Open settings button as liquid glass and drains back into it" /><br /><sub><b>Dialog</b>: opens from the button you pressed, drains back into it.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/magnifier.gif" alt="A glass magnifier lens follows the pointer across a lake scene, magnifying the middle and compressing the rim" /><br /><sub><b>Magnifier</b>: optical zoom with a real refracting rim.</sub></td>
    <td width="50%"><img src=".github/assets/dock.gif" alt="A dock whose icons swell as the pointer sweeps across, with the glass body stretching around them" /><br /><sub><b>Dock</b>: icons swell on springs, the glass stretches like a membrane.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src=".github/assets/toasts.gif" alt="New notifications rise into the stack and merge into one counted glass body" width="60%" /><br /><sub><b>Toast</b>: notifications melt into one stack instead of piling up.</sub></td>
  </tr>
</table>

## Why Glass UI

Most "glass" on the web is `backdrop-filter: blur()`: frosted plastic that never bends light, and text that becomes unreadable over a busy photo. Glass UI treats glass as an optical material and an accessibility problem at the same time.

| | CSS `backdrop-filter` | SVG displacement maps | **Glass UI** |
|---|:---:|:---:|:---:|
| Bends what is behind it | ✗ | static shapes only | ✓ every frame, including real page content |
| Shapes melt into each other (droplets, necks, pours) | ✗ | ✗ | ✓ |
| Rim light, specular, dispersion, soft shadow | ✗ | ✗ | ✓ |
| Text tint adapts to keep WCAG AA contrast | ✗ | ✗ | ✓ worst-case sampling |
| Works in every browser | ✓ | Chromium only | ✓ with CSS fallback |
| Respects reduced motion / transparency / contrast | manual | manual | ✓ built in |

## Quick start

> Requires React 19, Tailwind CSS v4 and a project set up for shadcn (`npx shadcn@latest init`).

**1. Add the kit** (or a single component, see the table below):

```bash
npx shadcn@latest add https://<your-glassui-host>/r/glassui.json
```

**2. Import the stylesheet once** (fallbacks, solid mode and adaptive ink colours):

```css
/* app/globals.css */
@import "tailwindcss";
@import "../components/glassui/styles/glassui.css";
```

**3. Give the glass something to bend:**

```tsx
import { Backdrop, Button, Slider } from '@/components/glassui'

export function Hero() {
  return (
    <Backdrop scene="sky" className="grid min-h-[70vh] place-items-center gap-6">
      <Button variant="tinted">Start focusing</Button>
      <Slider aria-label="Volume" defaultValue={[60]} className="w-72" />
    </Backdrop>
  )
}
```

The source lands in `components/glassui/`. Read it, change it, keep it.

## Components

Every component is a proven accessible primitive with glass layered on top. The glass canvas is `aria-hidden`, so focus, roles and events always stay on your element.

| Component | What it solves | Built on |
|---|---|---|
| **Backdrop** | The scene glass bends: animated scenes, your own canvas drawing or an image | Canvas2D |
| **Button** | Clear, frosted or coloured glass that swells into a lens when pressed; `onAction` morphs the label to pending and done while the width flows | `<button>` + Motion |
| **Card** | Frosted content surface with readable text and an optional tilt | Surface |
| **Chart** | Bar chart of liquid-filled tubes with a spoken summary | `role="group"` + buttons |
| **Checkbox** | Floods with colour from the centre on a spring as the mark draws itself; mixed state | Radix Checkbox + Motion |
| **Command Palette** | ⌘K: a bead drops and spreads into the palette; fixed size while you type, a gliding highlight | cmdk + Radix Dialog |
| **Context Menu** | The item lifts, the page blurs, the menu grows from the press point | Radix Context Menu |
| **Dialog** | A modal that pours from its trigger and drains back | Radix Dialog |
| **Dock** | Magnifying toolbar with roving focus | `role="toolbar"` |
| **Gauge** | Gradient or banded arc with a glass bead that glides and settles | SVG + Surface |
| **Input** | Frost clears on focus; floating label, hint, error, clear button | `<input>` + `<label>` |
| **Island** | A Dynamic Island of black glass: compact, minimal and expanded, a second activity that splits off like a drop, alerts | Surface |
| **Magnifier** | Optical zoom for photos, maps and fine print; keyboard-driven | Backdrop |
| **Menu** | The button's own glass grows into its menu and folds back into the button on close | Radix Dropdown Menu |
| **Navbar** | Navigation that stays readable over photos as you scroll | `<nav>` + adaptive tint |
| **Number Roll** | Digits roll on springs with motion blur | `Intl.NumberFormat` |
| **Page Control** | Droplet page dots that track a swipe exactly | Springs |
| **Picker** | Wheel picker with a cylindrical lens over the chosen value | `role="spinbutton"` |
| **Popover** | A surface that pours out of its button | Radix Popover |
| **Progress** | Liquid climbs a glass tube or ring and sloshes on jumps | `role="progressbar"` |
| **Scroll Edge** | Progressive blur and fade where content meets a floating bar | backdrop-filter |
| **Search** | A field that grows into its results on a spring; scope chips, gliding highlight | cmdk |
| **Select** | The list swells out of its field as one body of glass, holds on by a neck that snaps, closes the same way back | Radix Select + Motion |
| **Sheet** | Bottom sheet with detents and a grabber; tracks the finger, rubber-bands, and throws to the detent the flick points at | Radix Dialog |
| **Skeleton** | Loading as frost with a soft wash of light; it melts away as content arrives | Surface + Motion |
| **Slider** | A liquid fill that leans as you drag; the solid pill thumb opens into a lens with the track magnified inside; ranges | Radix Slider |
| **Stepper** | One capsule of glass that leans toward the side you press; rolling digits, hold to repeat, a bump at its limits | Number Roll |
| **Surface** | Turn any element into refracting glass (`asChild`, materials, custom shapes) | WebGL2 + Radix Slot |
| **Switch** | A bead rolls across and liquid fills the track | Radix Switch |
| **Tab Bar** | Floating glass tab bar; drag the lens across tabs, shrinks to the current tab on scroll | Surface |
| **Tabs** | Switch a view in place: the pill slides to the new option, clear glass on the way | Radix Toggle Group |
| **Toast** | Slide in on a spring and tuck into one stack; hover to fan out, swipe to dismiss. Types, `toast.promise`, custom icons, six positions, light/dark | Motion + ARIA live region |
| **Tooltip** | A pill of clear glass that condenses from its trigger's edge; light or dark | Radix Tooltip |

Install any one of them on its own:

```bash
npx shadcn@latest add https://<your-glassui-host>/r/slider.json
```

Each pulls in `glass-core` (the engine) automatically. A single component imports from its own file, `@/components/glassui/ui/slider`; the one-line `@/components/glassui` import comes with the full kit.

Every component has a docs page with live examples (55 in all), each showing its exact source.

## How it works

- **Shapes.** Each surface is a signed-distance rounded box. A second box can be smooth-unioned in, which is how droplets stretch, necks thin and snap, and dialogs pour.
- **Optics.** A curved bevel pulls the backdrop toward the centre at the rim and the plateau magnifies slightly, like a thick lens. Optional per-channel dispersion, mip-based frost.
- **Light.** A fresnel rim that faces the light, bevel specular, a pointer glow, a soft contact shadow.
- **Glass on glass.** A surface can provide itself as a backdrop (`provideBackdrop`), so a lens can bend the track it sits in.
- **Glass on the page.** With no scene under it, a surface paints the page beneath it into a canvas and bends that, so a bar, a toast or a popover refracts the real text and images under it.
- **Motion.** Closed-form damped springs: frame-rate independent, interruptible, one small overshoot by default (`playful` for more). Controls are **solid at rest and turn into a clear lens while pressed or moving**, closing as they arrive so the swell and the settle are one motion.
- **DOM motion.** Toasts, the checkbox fill and the skeleton melt use [Motion](https://motion.dev) springs; the glass itself runs on the engine's own springs so both stay in step.
- **Resilient.** If the GPU drops the WebGL context, every surface falls back to CSS glass and returns when the context is restored.
- **One context, one loop.** Every surface is drawn by a single WebGL2 context and copied into its own 2D canvas, so pages never hit the browser's context limit. A surface redraws only when its shape, backdrop or light changes, and frosted glass refreshes from animated scenes at about 8 Hz. Over static scenes the loop stops completely at rest; animated scenes keep it running at their own frame rate.

## Accessibility

Glass UI is built so that glass never costs anyone the ability to use the interface.

- **Behaviour from proven primitives**: Radix and cmdk handle keyboard support, focus management and ARIA. Glass is decoration.
- **Adaptive tint**: surfaces that carry text (buttons, inputs, cards, bars, dialogs, popovers, the palette, toasts, tabs) sample what is behind them, take the *worst* sample rather than the average, and raise the tint until ink reaches **4.5:1** (`data-ink="dark|light"`, `--glass-ink`). Over images the engine cannot read, it assumes a mid-tone and errs on the safe side.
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
| At rest, static scenes | **0** frames scheduled (verified by test) |

## Make it yours

Every colour the components use is a CSS variable with a sensible default in `glassui.css`:

```css
:root {
  --glass-ink: #1f2a33;          /* text on glass (adaptive surfaces switch it to white when needed) */
  --glass-ink-muted: #4a5864;
  --glass-accent: #2f6f96;        /* liquid fills, tinted glass */
  --glass-focus: #2f6f96;         /* focus rings */
  --glass-font-display: inherit;  /* headings inside components */
}
```

```tsx
// Materials: 'clear' | 'frosted' | 'tinted' | 'dark', or tune every parameter
<Surface material={{ base: 'clear', refraction: 32, bevel: 20, magnify: 1.12, chroma: 0.2 }} />

// Motion: 'snappy' | 'liquid' (default) | 'gentle' | 'playful' | 'viscous'
<GlassProvider material="frosted" motion="gentle">{children}</GlassProvider>

// Your own scene: any Canvas2D drawing becomes a backdrop the glass bends
<Backdrop scene={{ animated: true, fps: 30, draw: (ctx, w, h, t) => { /* … */ } }} />
```

The **Glass Tuner** page lets you drag every parameter live and copy the props.

## Still, the demo app

<img src=".github/assets/still.jpg" alt="Still: a focus timer with a liquid progress ring, session tabs, sound mixer with liquid sliders and a task list, all in glass over a sky scene" width="100%" />

**Still** is a focus timer built entirely from Glass UI: a liquid ring timer, glass tabs for the session, a sound mixer with synthesised rain, café, waves and fire (Web Audio, no files), a task list with bubble checkboxes, a pour-out settings dialog with a lens picker, merge toasts and a ⌘K palette. It saves to `localStorage` and lives at `/app`.

## Browser support

Chrome, Edge, Safari and Firefox with WebGL2 get the full glass. Anything else gets frosted CSS glass with the same behaviour, so nothing breaks.

## Known limits

- Over plain page content the glass bends a painted picture of the page. That picture covers backgrounds, text, images, SVG and canvases, not shadows, masks or `::before`/`::after`, and it is repainted when the glass moves or the page scrolls, not on every DOM change.
- The install commands point at the site that serves `/r/*.json`. See [Deploy the site](#deploy-the-site).

## Deploy the site

The site and the registry are one Next.js app. On **Vercel**, import the repository and deploy: the build regenerates `public/r/*.json` with your production URL (from `VERCEL_PROJECT_PRODUCTION_URL`), so the shadcn install commands work straight away. To use a custom domain, set `NEXT_PUBLIC_SITE_URL=https://your-domain` in the project's environment variables and redeploy.

On any other host, set `NEXT_PUBLIC_SITE_URL` before `pnpm build`.

## Run the site locally

```bash
git clone https://github.com/hardikverma22/glassui && cd glassui
pnpm install
pnpm dev     # docs, gallery, tuner and the Still app at http://localhost:3000
```

Tests: `pnpm test` (unit) and `pnpm test:e2e` (Playwright: pages, accessibility with axe, keyboard maps, engine, no-WebGL fallback). Run them locally before you push.

## Credits

Inspired by Apple's Liquid Glass. Behaviour by [Radix UI](https://www.radix-ui.com) and [cmdk](https://cmdk.paco.me); DOM motion by [Motion](https://motion.dev). The page painter (`dom-snapshot.ts`) comes from [liquid-glass](https://github.com/bilalgursen/liquid-glass) under MIT; see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## License

[MIT](./LICENSE)
