import type { Page } from '@playwright/test'

export const routes = ['/', '/components', '/docs', '/docs/installation', '/docs/surface', '/docs/backdrop', '/docs/navbar', '/docs/slider', '/docs/tabs', '/docs/switch', '/docs/toast', '/docs/picker', '/docs/progress', '/docs/command-palette', '/docs/card', '/docs/dialog', '/docs/button', '/docs/input', '/docs/checkbox', '/docs/tooltip', '/docs/popover', '/docs/magnifier', '/docs/dock', '/docs/skeleton', '/docs/number-roll', '/docs/chart', '/docs/search', '/docs/select', '/docs/menu', '/docs/stepper', '/docs/island', '/docs/sheet', '/docs/tab-bar', '/docs/context-menu', '/docs/gauge', '/docs/page-control', '/docs/scroll-edge', '/tuner', '/app']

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
