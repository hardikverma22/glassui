import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { settle } from './helpers'

for (const route of ['/', '/components', '/docs', '/docs/slider', '/docs/dialog', '/docs/input', '/docs/magnifier', '/docs/dock', '/docs/chart', '/docs/checkbox', '/tuner', '/app']) {
  test(`axe: ${route} has no serious or critical violations`, async ({ page }) => {
    await page.goto(route)
    await settle(page, 1200)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    const summary = bad.map((v) => `${v.id}: ${v.help} -> ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)
    expect(summary).toEqual([])
  })
}
