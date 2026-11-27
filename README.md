# Meniscus

Accessible liquid glass components for React 19 and Tailwind CSS v4, with real refraction drawn by one shared WebGL2 renderer, spring physics, and CSS fallbacks. Installs through the shadcn CLI, so the code lives in your project.

The site includes **Still**, a focus timer with a synthesised ambient sound mixer and a task list, built entirely from the kit.

## What's inside

| | |
|---|---|
| Foundations | `GlassSurface`, `GlassBackdrop`, `GlassProvider` |
| Components | Glass Bar, Liquid Slider, Droplet Segmented Control, Bead Switch, Merge Toasts, Lens Picker, Liquid Progress (bar + ring), Command Palette, Glass Card, Pour Dialog |

Every component is a proven accessible primitive (Radix UI, cmdk) with glass layered on top. The glass canvas is decorative (`aria-hidden`), so focus, roles and events stay on your element.

## How the glass works

- **Shapes**: signed-distance rounded boxes; a second box can be smooth-unioned in for droplets, necks and pours.
- **Optics**: a curved bevel pulls the backdrop toward the centre at the rim, the plateau magnifies slightly, optional per-channel dispersion, mip-based frost.
- **Light**: a fresnel rim that faces the light, bevel specular, a pointer glow and a soft contact shadow.
- **Backdrops**: glass bends a `GlassBackdrop` (built-in scenes, your own canvas drawing, or an image), or another glass surface (`provideBackdrop`). Over plain DOM, the shader draws rim, light and shadow and CSS blurs what is behind.
- **Motion**: closed-form damped springs (frame-rate independent, interruptible). Controls are solid at rest and turn into a clear, larger lens while pressed or moving.
- **One loop**: one `requestAnimationFrame` loop steps every spring and redraws only the surfaces that changed; at rest it stops.

## Fallbacks and settings

| Situation | Result |
|---|---|
| No WebGL2 / `quality="css"` | Frosted CSS glass (never a blank box) |
| `prefers-reduced-transparency`, `prefers-contrast: more` | Solid surfaces |
| `forced-colors` | System colours |
| `prefers-reduced-motion` | Springs jump to rest; scenes stop |

Text on glass uses **adaptive tint**: the renderer samples what is behind each surface and adjusts tint and ink to keep WCAG AA (4.5:1).

## Develop

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm registry       # writes registry.json and public/r/*.json (set NEXT_PUBLIC_SITE_URL first)
pnpm test           # unit tests (springs, contrast, materials, toasts)
pnpm build && pnpm test:e2e   # Playwright: smoke, axe, keyboard, engine, fallback
```

## Measured

- Apple M4 Pro, Chromium/Metal, 1440×900 @2x, home page with 46 glass surfaces over the animated sky: **60 fps**, engine cost **0.5 ms median / 1.3 ms p95** per frame.
- The loop stops completely when nothing moves (verified by test).
- One WebGL context per page regardless of surface count.

## Tests

162 Playwright tests (all passing) across Chromium (GPU), Chromium without WebGL, reduced motion, mobile (Pixel 7), Firefox and WebKit, plus 14 unit tests. Note: on this machine Playwright's WebKit build does not deliver synthetic mouse clicks on any page (even a bare `<button>`), so the WebKit suite drives the UI with the keyboard.
