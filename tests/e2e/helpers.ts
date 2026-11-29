import type { Page } from '@playwright/test'

export const routes = ['/', '/components', '/docs', '/docs/installation', '/docs/glass-surface', '/docs/glass-backdrop', '/docs/glass-bar', '/docs/liquid-slider', '/docs/glass-tabs', '/docs/bead-switch', '/docs/merge-toasts', '/docs/lens-picker', '/docs/liquid-progress', '/docs/command-palette', '/docs/glass-card', '/docs/pour-dialog', '/docs/glass-button', '/docs/glass-input', '/docs/bubble-checkbox', '/docs/glass-tooltip', '/docs/glass-popover', '/docs/magnifier-lens', '/docs/glass-dock', '/docs/thaw-skeleton', '/docs/number-roll', '/docs/liquid-chart', '/docs/glass-search', '/docs/glass-select', '/docs/glass-menu', '/docs/glass-stepper', '/docs/glass-island', '/tuner', '/app']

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

/** Tests that drive a page's main demo hide the Examples section, which repeats the same controls. */
export async function hideExamples(page: Page) {
  await page.addInitScript(() => {
    const css = '#examples, #examples + div { display: none !important; }'
    const add = () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s) }
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add)
  })
}
