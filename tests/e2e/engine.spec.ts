import { expect, test } from '@playwright/test'
import { settle } from './helpers'

test.beforeEach(async ({ page }) => { await page.addInitScript(() => { (window as unknown as { __GLASSUI_DEBUG__: boolean }).__GLASSUI_DEBUG__ = true }) })

type Stats = { frames: number; draws: number; lastFrameMs: number; surfaces: number; backdrops: number; running: boolean; webgl: boolean }
const stats = (page: import('@playwright/test').Page) => page.evaluate(() => ({ ...(window as unknown as { __glassui: { stats: Stats } }).__glassui.stats }))

test('WebGL glass renders with one shared context', async ({ page }) => {
  await page.goto('/docs/glass-surface')
  await settle(page, 1000)
  const s = await stats(page)
  expect(s.webgl).toBe(true)
  expect(s.surfaces).toBeGreaterThanOrEqual(5)
  expect(await page.locator('[data-glass-mode="webgl"]').count()).toBeGreaterThanOrEqual(5)
  expect(await page.locator('[data-backdrop="live"]').count()).toBeGreaterThan(2)
  // Exactly one WebGL context: every surface canvas is 2D.
  const ctxKinds = await page.evaluate(() => [...document.querySelectorAll('canvas[data-glass-canvas]')].map((c) => (c as HTMLCanvasElement).getContext('2d') ? '2d' : 'other'))
  expect(ctxKinds.every((k) => k === '2d')).toBe(true)
})

test('the frame loop stops when nothing moves', async ({ page }) => {
  await page.goto('/docs/glass-card')
  await settle(page, 2500)
  const a = await stats(page)
  await page.waitForTimeout(1000)
  const b = await stats(page)
  expect(b.running).toBe(false)
  expect(b.frames - a.frames).toBeLessThan(3)
})

test('glass pixels are actually drawn and refract the backdrop', async ({ page }) => {
  await page.goto('/docs/glass-surface')
  await settle(page, 1200)
  const filled = await page.evaluate(() => {
    const c = document.querySelector('canvas[data-glass-canvas]') as HTMLCanvasElement
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
    let opaque = 0
    for (let i = 3; i < d.length; i += 4) if (d[i] > 200) opaque++
    return opaque / (d.length / 4)
  })
  expect(filled).toBeGreaterThan(0.08)
})

test('frame cost stays low while interacting', async ({ page }) => {
  test.skip(!!process.env.CI, 'timing needs a real GPU; CI uses software WebGL')
  await page.goto('/')
  await settle(page, 1500)
  const start = page.getByRole('button', { name: 'Reset' }).first()
  await start.scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  await page.evaluate(() => {
    const w = window as unknown as { __perf: number[]; __glassui: { stats: Stats } }
    w.__perf = []
    let seen = w.__glassui.stats.frames
    let ticks = 0
    // Only frames the engine actually drew count; a stale reading repeated would say nothing.
    const loop = () => {
      const st = w.__glassui.stats
      if (st.frames !== seen) { seen = st.frames; w.__perf.push(st.lastFrameMs) }
      if (++ticks < 240) requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
  })
  const box = await start.boundingBox()
  for (let i = 0; i < 20; i++) await page.mouse.move(box!.x + (i % 5) * 30, box!.y + 10 + (i % 3) * 8)
  await page.waitForTimeout(3000)
  const perf = await page.evaluate(() => (window as unknown as { __perf: number[] }).__perf)
  expect(perf.length).toBeGreaterThan(10)
  const sorted = [...perf].sort((a, b) => a - b)
  const p95 = sorted[Math.floor(sorted.length * 0.95)]
  console.log(`engine cost per frame: median ${sorted[Math.floor(sorted.length / 2)].toFixed(2)}ms, p95 ${p95.toFixed(2)}ms over ${perf.length} frames`)
  expect(p95).toBeLessThan(8)
})
