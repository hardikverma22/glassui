// Screenshots each component's live demo with the real GPU. Usage: node scripts/shoot.mjs <outDir> [baseUrl] [slugs...]
import { chromium } from '@playwright/test'
const [out = 'shots', base = 'http://127.0.0.1:3100', ...only] = process.argv.slice(2)
const all = ['glass-surface','glass-backdrop','glass-bar','liquid-slider','droplet-segmented','bead-switch','merge-toasts','lens-picker','liquid-progress','command-palette','glass-card','pour-dialog','glass-button','glass-input','bubble-checkbox','glass-tooltip','glass-popover','magnifier-lens','glass-dock','thaw-skeleton','number-roll','liquid-chart']
const slugs = only.length ? only : all
const b = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 })
for (const s of slugs) {
  await p.goto(`${base}/docs/${s}`)
  await p.waitForTimeout(2200)
  const stage = p.locator('[data-glass-backdrop]').first()
  await stage.scrollIntoViewIfNeeded()
  await p.waitForTimeout(600)
  await stage.screenshot({ path: `${out}/${s}.png` })
}
await b.close()
console.log('shot', slugs.length)
