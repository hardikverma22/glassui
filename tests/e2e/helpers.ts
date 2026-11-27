import type { Page } from '@playwright/test'

export const routes = ['/', '/components', '/docs', '/docs/installation', '/docs/glass-surface', '/docs/glass-backdrop', '/docs/glass-bar', '/docs/liquid-slider', '/docs/droplet-segmented', '/docs/bead-switch', '/docs/merge-toasts', '/docs/lens-picker', '/docs/liquid-progress', '/docs/command-palette', '/docs/glass-card', '/docs/pour-dialog', '/tuner', '/app']

/** Collects console errors and page errors (ignores known browser noise). */
export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    const t = m.text()
    if (/favicon|Failed to load resource.*404|WebGL|GPU stall|swiftshader|AudioContext/i.test(t)) return
    errors.push(t)
  })
  return errors
}

export async function settle(page: Page, ms = 600) {
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(ms)
}
