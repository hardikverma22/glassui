import { expect, test } from '@playwright/test'
import { settle, hideExamples } from './helpers'

test.describe('new components: keyboard and semantics', () => {
  test.beforeEach(async ({ page }) => { await hideExamples(page) })
  test('bubble checkbox toggles and the parent shows a mixed state', async ({ page }) => {
    await page.goto('/docs/bubble-checkbox')
    await settle(page)
    const parent = page.getByRole('checkbox', { name: "Today's rituals" })
    await expect(parent).toHaveAttribute('aria-checked', 'mixed')
    const walk = page.getByRole('checkbox', { name: 'Evening walk' })
    await walk.focus()
    await page.keyboard.press('Space')
    await expect(walk).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('checkbox', { name: 'Deep work block' }).focus()
    await page.keyboard.press('Space')
    await expect(parent).toHaveAttribute('aria-checked', 'true')
  })

  test('glass input links hint and error, and clears', async ({ page }) => {
    await page.goto('/docs/glass-input')
    await settle(page)
    const input = page.getByRole('textbox', { name: 'Email' })
    await expect(input).toHaveAccessibleDescription(/weekly summary/)
    await input.fill('not-an-email')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Enter an email/)
    await page.getByRole('button', { name: 'Clear Email' }).focus()
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('')
    await expect(input).toBeFocused()
  })

  test('glass button runs an async action: pending, done, back to idle', async ({ page }) => {
    await page.goto('/docs/glass-button')
    await settle(page)
    const save = page.getByRole('button', { name: 'Save changes' })
    const busy = page.getByRole('button', { name: 'Saving' })
    // Retry until the page has hydrated and the press is handled.
    await expect(async () => {
      if (await save.count()) { await save.focus(); await page.keyboard.press('Enter') }
      await expect(busy).toHaveAttribute('aria-busy', 'true', { timeout: 600 })
    }).toPass({ timeout: 8000 })
    await expect(busy).toHaveAttribute('aria-disabled', 'true')
    await expect(page.getByRole('status').filter({ hasText: 'Saving' })).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible({ timeout: 4000 })
    await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible({ timeout: 6000 })
  })

  test('tooltip shows on keyboard focus and names the button', async ({ page }) => {
    await page.goto('/docs/glass-tooltip')
    await settle(page)
    await page.getByRole('button', { name: 'Italic' }).focus()
    await expect(page.getByRole('tooltip')).toHaveText('Italic', { timeout: 3000 })
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  })

  test('popover opens from its trigger and returns focus', async ({ page }) => {
    await page.goto('/docs/glass-popover')
    await settle(page)
    const trigger = page.getByRole('button', { name: 'Remind me' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByText(/Remind me in 10 minutes/)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 5000 })
    await expect(trigger).toBeFocused()
  })

  test('magnifier moves and zooms by keyboard, and announces zoom', async ({ page }) => {
    await page.goto('/docs/magnifier-lens')
    await settle(page)
    const mag = page.getByRole('group', { name: /Magnifier/ })
    await mag.focus()
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('+')
    await expect(page.locator('[aria-live="polite"]').filter({ hasText: 'Zoom' })).toHaveText('Zoom 2.7 times')
    await page.keyboard.press('-')
    await page.keyboard.press('-')
    await expect(page.locator('[aria-live="polite"]').filter({ hasText: 'Zoom' })).toHaveText('Zoom 1.7 times')
  })

  test('dock is a toolbar with roving focus', async ({ page }) => {
    await page.goto('/docs/glass-dock')
    await settle(page)
    const bar = page.getByRole('toolbar', { name: 'Apps' })
    await expect(bar.getByRole('button')).toHaveCount(5)
    await bar.getByRole('button', { name: 'Focus' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(bar.getByRole('button', { name: 'Notes' })).toBeFocused()
    await page.keyboard.press('End')
    await expect(bar.getByRole('button', { name: 'Settings' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(bar.getByRole('button', { name: 'Settings' })).toHaveAttribute('aria-pressed', 'true')
    await expect(bar.locator('[tabindex="0"]')).toHaveCount(1)
  })

  test('liquid chart bars are named and keyboard reachable', async ({ page }) => {
    await page.goto('/docs/liquid-chart')
    await settle(page)
    const list = page.getByRole('list', { name: 'Focus hours' })
    await expect(list).toHaveAccessibleDescription(/Mon 2\.5 h, Tue 3\.2 h/)
    await expect(list.getByRole('listitem')).toHaveCount(7)
    await page.getByRole('img', { name: 'Mon: 2.5 h' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('img', { name: 'Tue: 3.2 h' })).toBeFocused()
  })

  test('number roll exposes the plain value to assistive tech', async ({ page }) => {
    await page.goto('/docs/number-roll')
    await settle(page)
    await expect(page.locator('.sr-only').filter({ hasText: '52.1' })).toHaveCount(1)
    await page.getByRole('radio', { name: 'Year' }).focus()
    await page.keyboard.press('Space')
    await expect(page.locator('.sr-only').filter({ hasText: '2,480.5' })).toHaveCount(1)
  })

  test('thaw marks the region busy, then releases it', async ({ page }) => {
    await page.goto('/docs/thaw-skeleton')
    await settle(page, 200)
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(1)
    await expect(page.getByRole('status').filter({ hasText: 'Loading' })).toHaveCount(1)
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 6000 })
    await expect(page.getByText('Ada Kim', { exact: true })).toBeVisible()
  })

  test('glass select opens from the keyboard, picks with typeahead and skips disabled options', async ({ page }) => {
    await page.goto('/docs/glass-select')
    await settle(page)
    const field = page.getByRole('combobox', { name: /Delivery/ })
    await expect(field).toHaveText(/Choose a speed/)
    await expect(async () => {
      await field.focus()
      await page.keyboard.press('Enter')
      await expect(page.getByRole('listbox')).toBeVisible({ timeout: 600 })
    }).toPass({ timeout: 8000 })
    await expect(page.getByRole('option', { name: 'Pickup (closed today)' })).toHaveAttribute('aria-disabled', 'true')
    // Wait until the list has focus, then type: Radix matches the letters typed in a row.
    await expect(page.locator('[role=option]:focus')).toHaveCount(1)
    await page.keyboard.type('Sa', { delay: 40 })
    await expect(page.getByRole('option', { name: 'Same day' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(field).toHaveText(/Same day/)
    await expect(field).toBeFocused()
  })
  test('glass menu opens over its button, stays open after a click and runs an action from the keyboard', async ({ page }) => {
    await page.goto('/docs/glass-menu')
    await settle(page)
    const button = page.getByRole('button', { name: 'Note actions' })
    await expect(button).toHaveAttribute('aria-haspopup', 'menu')
    // A click opens it; the release lands on the menu (which covers the button) without picking a row.
    await expect(async () => {
      await button.click()
      await expect(page.getByRole('menu')).toBeVisible({ timeout: 600 })
    }).toPass({ timeout: 8000 })
    await page.waitForTimeout(300)
    await expect(page.getByRole('menu')).toBeVisible()
    await expect(page.getByRole('menuitem', { name: /Delete/ })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toBeHidden()
    await expect(button).toBeFocused()
    // Keyboard: Enter opens on the first action, arrows move, Enter runs it.
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menuitem', { name: /Pin note/ })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('menuitem', { name: /Duplicate/ })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menu')).toBeHidden()
    await expect(page.getByText('Note duplicated')).toBeVisible()
  })
})
