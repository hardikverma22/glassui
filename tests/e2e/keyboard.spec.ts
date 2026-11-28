import { expect, test } from '@playwright/test'
import { settle, hideExamples } from './helpers'

test.describe('keyboard and screen-reader behaviour', () => {
  test.beforeEach(async ({ page }) => { await hideExamples(page) })
  test('liquid slider responds to arrows, Home and End', async ({ page }) => {
    await page.goto('/docs/liquid-slider')
    await settle(page)
    const thumb = page.getByRole('slider', { name: 'Volume' })
    await thumb.focus()
    const before = Number(await thumb.getAttribute('aria-valuenow'))
    await page.keyboard.press('ArrowRight')
    await expect(thumb).toHaveAttribute('aria-valuenow', String(before + 1))
    await page.keyboard.press('End')
    await expect(thumb).toHaveAttribute('aria-valuenow', '100')
    await page.keyboard.press('Home')
    await expect(thumb).toHaveAttribute('aria-valuenow', '0')
  })

  test('range slider has two named thumbs that keep their distance', async ({ page }) => {
    await page.goto('/docs/liquid-slider')
    await settle(page)
    const lo = page.getByRole('slider', { name: 'Focus window minimum' })
    const hi = page.getByRole('slider', { name: 'Focus window maximum' })
    await expect(lo).toHaveAttribute('aria-valuenow', '25')
    await expect(hi).toHaveAttribute('aria-valuenow', '70')
    await hi.focus()
    for (let i = 0; i < 4; i++) await page.keyboard.press("PageDown")
    await expect(hi).toHaveAttribute('aria-valuenow', '30')
    await expect(lo).toHaveAttribute('aria-valuetext', '25 minutes')
  })

  test('droplet Glass Tabs is a radio group with roving focus', async ({ page }) => {
    await page.goto('/docs/glass-tabs')
    await settle(page)
    const week = page.getByRole('radio', { name: 'Week' })
    await expect(week).toHaveAttribute('aria-checked', 'true')
    await week.focus()
    await page.keyboard.press('ArrowRight')
    const month = page.getByRole('radio', { name: 'Month' })
    await expect(month).toBeFocused()
    await page.keyboard.press('Space')
    await expect(month).toHaveAttribute('aria-checked', 'true')
  })

  test('bead switch toggles with Space', async ({ page }) => {
    await page.goto('/docs/bead-switch')
    await settle(page)
    const sw = page.getByRole('switch', { name: 'Sounds' })
    await expect(sw).toHaveAttribute('aria-checked', 'false')
    await sw.focus()
    await page.keyboard.press('Space')
    await expect(sw).toHaveAttribute('aria-checked', 'true')
  })

  test('lens picker is a spinbutton', async ({ page }) => {
    await page.goto('/docs/lens-picker')
    await settle(page)
    const hours = page.getByRole('spinbutton', { name: 'Hours' })
    await expect(hours).toHaveAttribute('aria-valuenow', '9')
    await hours.focus()
    await page.keyboard.press('ArrowUp')
    await expect(hours).toHaveAttribute('aria-valuenow', '10')
    await expect(hours).toHaveAttribute('aria-valuetext', '10')
    await page.keyboard.press('PageDown')
    await expect(hours).toHaveAttribute('aria-valuenow', '5')
    await page.keyboard.press('End')
    await expect(hours).toHaveAttribute('aria-valuenow', '23')
  })

  test('pour dialog traps focus and returns it to the trigger', async ({ page }) => {
    await page.goto('/docs/pour-dialog')
    await settle(page)
    const trigger = page.getByRole('button', { name: 'Open settings' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Settings' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('slider')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 5000 })
    await expect(trigger).toBeFocused()
  })

  test('command palette opens with Ctrl/Cmd+K, filters and closes', async ({ page, browserName }) => {
    await page.goto('/app')
    await settle(page)
    await page.getByRole('button', { name: 'Reset' }).focus()
    await page.keyboard.press(browserName === 'webkit' ? 'Meta+k' : 'Control+k')
    const input = page.getByPlaceholder('Type a command or search…')
    await expect(input).toBeFocused()
    await input.fill('long break')
    await expect(page.getByRole('option', { name: /Take a long break/ })).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 5000 })
    await expect(page.getByRole('radio', { name: 'Long break' })).toHaveAttribute('aria-checked', 'true')
  })

  test('toasts stack, fan out on focus and are announced', async ({ page }) => {
    await page.goto('/docs/merge-toasts')
    await settle(page)
    // Three different toasts (the same one three times would count up instead of stacking).
    for (const name of ['Success', 'Error', 'Info']) {
      await page.getByRole('button', { name, exact: true }).focus()
      await page.keyboard.press('Enter')
    }
    const region = page.getByRole('region', { name: 'Notifications' })
    await expect(region.locator('li')).toHaveCount(3)
    await expect(region.locator('[aria-live="polite"]')).toContainText('Break in 5 minutes')
    // Toasts tucked behind the front one are hidden from assistive tech until the stack opens.
    await expect(region.getByRole('button', { name: /^Dismiss:/ })).toHaveCount(1)
    // Only the front toast is reachable while stacked; focusing it fans the stack out.
    await region.getByRole('button', { name: 'Dismiss: Break in 5 minutes' }).first().focus()
    await expect(region.getByRole('button', { name: /^Dismiss:/ })).toHaveCount(3)
    await page.keyboard.press('Enter')
    await expect(region.locator('li')).toHaveCount(2)
  })

  test('Still timer starts and counts down', async ({ page }) => {
    await page.goto('/app')
    await settle(page)
    const start = page.getByRole('button', { name: 'Start timer' })
    await start.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Pause timer' })).toBeVisible()
    await page.waitForTimeout(2300)
    const ring = page.getByRole('progressbar', { name: 'Focus progress' })
    const text = await ring.getAttribute('aria-valuetext')
    expect(text).toMatch(/^24:5\d left$/)
    await page.getByRole('button', { name: 'Pause timer' }).focus()
    await page.keyboard.press('Enter')
  })

  test('Still tasks can be added and checked', async ({ page }) => {
    await page.goto('/app')
    await settle(page)
    const bar = page.getByRole('progressbar', { name: 'Tasks done today' })
    await page.getByLabel('Add a task').fill('Write the release notes')
    await page.keyboard.press('Enter')
    const box = page.getByRole('checkbox', { name: 'Write the release notes' })
    await expect(box).toHaveAttribute('aria-checked', 'false')
    const before = Number(await bar.getAttribute('aria-valuenow'))
    await box.focus()
    await page.keyboard.press('Space')
    await expect(box).toHaveAttribute('aria-checked', 'true')
    // Ticking a task fills the day's bar.
    await expect(bar).toHaveAttribute('aria-valuenow', String(before + 1))
    // Wait until Still has saved before reloading.
    await expect.poll(() => page.evaluate(() => {
      const t = JSON.parse(localStorage.getItem('still:v1') ?? '{}').tasks ?? []
      return t.some((x: { text: string; done: boolean }) => x.text === 'Write the release notes' && x.done)
    })).toBe(true)
    await page.reload()
    await settle(page)
    await expect(page.getByRole('checkbox', { name: 'Write the release notes' })).toHaveAttribute('aria-checked', 'true')
  })
})
