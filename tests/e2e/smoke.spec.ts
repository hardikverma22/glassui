import { expect, test } from '@playwright/test'
import { routes, settle, trackErrors } from './helpers'

for (const route of routes) {
  test(`loads ${route} without errors`, async ({ page }) => {
    const errors = trackErrors(page)
    const res = await page.goto(route)
    expect(res?.status()).toBe(200)
    await settle(page)
    await expect(page.locator('main').first()).toBeVisible()
    await expect(page.locator('h1').first()).toBeAttached()
    // Every glass surface resolved to a rendering tier.
    // (Waits for hydration, which can be slow on CI runners without a GPU.)
    await expect(page.locator('[data-glass-mode="pending"]')).toHaveCount(0, { timeout: 15_000 })
    expect(errors).toEqual([])
  })
}

test('llms.txt and registry are served', async ({ request }) => {
  const llms = await request.get('/llms.txt')
  expect(llms.ok()).toBe(true)
  expect(await llms.text()).toContain('# Glass UI')
  const reg = await request.get('/r/glassui.json')
  expect(reg.ok()).toBe(true)
  const json = await reg.json()
  expect(json.registryDependencies.length).toBe(32)
  const core = await (await request.get('/r/glass-core.json')).json()
  expect(core.files.length).toBe(15)
  for (const f of core.files) expect(f.content.length).toBeGreaterThan(50)
})

test('every docs page has live examples with their source', async ({ page }) => {
  // One test walks every docs page (31 of them), so it needs a longer budget than one page.
  test.setTimeout(180_000)
  for (const r of routes.filter((x) => x.startsWith('/docs/') && x !== '/docs/installation')) {
    await page.goto(r)
    const ex = page.locator('#examples + div > section')
    expect(await ex.count(), r).toBeGreaterThan(0)
    const first = ex.first()
    await first.getByRole('tab', { name: 'Code' }).click()
    await expect(first.getByRole('tabpanel').filter({ hasText: "from '@/components/glassui'" })).toBeVisible()
  }
})
