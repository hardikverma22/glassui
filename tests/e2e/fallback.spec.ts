import { expect, test } from '@playwright/test'
import { settle } from './helpers'

test('without WebGL every surface falls back to CSS glass and stays usable', async ({ page }, info) => {
  test.skip(info.project.name !== 'no-webgl', 'only meaningful without WebGL')
  await page.goto('/app')
  await settle(page, 800)
  expect(await page.locator('[data-glass-mode="webgl"]').count()).toBe(0)
  expect(await page.locator('[data-glass-mode="css"]').count()).toBeGreaterThan(5)
  expect(await page.locator('canvas[data-glass-canvas]').count()).toBe(0)
  // Fallback beads and droplets are visible.
  await expect(page.locator('.glass-fallback').first()).toBeVisible()
  // Still works.
  await page.getByRole('radio', { name: 'Short break' }).click()
  await expect(page.getByRole('progressbar', { name: 'Short break progress' })).toHaveAttribute('aria-valuetext', '05:00 left')
  await page.screenshot({ path: 'test-results/fallback-app.png' })
})
