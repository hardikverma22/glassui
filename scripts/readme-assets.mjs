// Records README screenshots and GIFs from a running production server (default :3300) on the GPU.
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, readdirSync } from 'node:fs'

const BASE = process.argv[2] ?? 'http://127.0.0.1:3300'
const OUT = '.github/assets'
const TMP = 'test-results/rec'
mkdirSync(OUT, { recursive: true })
rmSync(TMP, { recursive: true, force: true })
const args = ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist']
const browser = await chromium.launch({ channel: 'chromium', args })
const debug = () => { window.__MENISCUS_DEBUG__ = true }

// ---- stills ----
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await p.addInitScript(debug)
  await p.goto(`${BASE}/`)
  await p.waitForTimeout(3500)
  await p.screenshot({ path: `${TMP}-hero.png` })
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${TMP}-hero.png`, '-vf', 'scale=1600:-1', '-q:v', '3', `${OUT}/hero.jpg`])
  await p.goto(`${BASE}/app`)
  await p.waitForTimeout(3000)
  await p.screenshot({ path: `${TMP}-still.png` })
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${TMP}-still.png`, '-vf', 'scale=1600:-1', '-q:v', '3', `${OUT}/still.jpg`])
  await p.close()
}

// ---- gifs ----
async function record(name, path, act, { w = 900, h = 520, slow = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, recordVideo: { dir: `${TMP}/${name}`, size: { width: w, height: h } } })
  const p = await ctx.newPage()
  await p.addInitScript(debug)
  await p.goto(`${BASE}${path}`)
  await p.waitForTimeout(1800)
  const stage = p.locator('[data-glass-backdrop]').first()
  await stage.scrollIntoViewIfNeeded()
  await p.evaluate((s) => { window.__meniscus.timeScale = s }, slow)
  await p.waitForTimeout(500)
  const box = await stage.boundingBox()
  const t0 = Date.now()
  await act(p, box)
  const dur = (Date.now() - t0) / 1000
  await ctx.close()
  const file = readdirSync(`${TMP}/${name}`)[0]
  const crop = `crop=${Math.round(box.width)}:${Math.round(box.height)}:${Math.round(box.x)}:${Math.round(box.y)}`
  // Skip the page-load part; keep the action.
  const start = Math.max(0, 2.3)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(start), '-t', String(dur + 0.4), '-i', `${TMP}/${name}/${file}`, '-vf', `${crop},fps=24,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=sierra2_4a`, `${OUT}/${name}.gif`])
}

const center = (b) => [b.x + b.width / 2, b.y + b.height / 2]

await record('segmented', '/docs/segmented-control', async (p) => {
  for (const label of ['Month', 'Year', 'Day', 'Week']) {
    const r = await p.getByRole('radio', { name: label }).boundingBox()
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 8 })
    await p.mouse.down(); await p.waitForTimeout(260); await p.mouse.up()
    await p.waitForTimeout(700)
  }
})
await record('dock', '/docs/glass-dock', async (p, b) => {
  const r = await p.getByRole('toolbar').boundingBox()
  const y = r.y + r.height - 34
  await p.mouse.move(r.x - 40, y)
  await p.mouse.move(r.x + r.width + 40, y, { steps: 70 })
  await p.mouse.move(r.x + r.width * 0.35, y, { steps: 40 })
  await p.waitForTimeout(500)
  await p.mouse.move(b.x + 10, b.y + 10, { steps: 10 })
  await p.waitForTimeout(600)
})
await record('pour', '/docs/pour-dialog', async (p) => {
  const r = await p.getByRole('button', { name: 'Open settings' }).boundingBox()
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 6 })
  await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2)
  await p.waitForTimeout(1500)
  await p.keyboard.press('Escape')
  await p.waitForTimeout(1200)
}, { h: 640 })
await record('magnifier', '/docs/magnifier-lens', async (p, b) => {
  const [cx, cy] = center(b)
  const pts = [[-0.3, -0.1], [0.25, 0.15], [0.05, -0.2], [-0.15, 0.2], [0.3, -0.05]]
  for (const [dx, dy] of pts) { await p.mouse.move(cx + dx * b.width, cy + dy * b.height, { steps: 22 }); await p.waitForTimeout(150) }
})
await record('toasts', '/docs/merge-toasts', async (p) => {
  const r = await p.getByRole('button', { name: 'Show a notification' }).boundingBox()
  for (let i = 0; i < 3; i++) { await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(1100) }
}, { h: 720 })
await browser.close()
console.log(readdirSync(OUT).join(' '))
