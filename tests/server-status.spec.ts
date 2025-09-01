import { test, expect } from '@playwright/test'

test('server status banner renders and optionally all green', async ({ page }) => {
  await page.goto('/')

  const container = page.getByTestId('server-status')
  await expect(container).toBeVisible()

  const mlDot = page.getByTestId('ml-dot')
  const genDot = page.getByTestId('gen-dot')
  const hookDot = page.getByTestId('hook-dot')

  if (process.env.E2E_EXPECT_SERVICES_UP === '1') {
    await expect(mlDot.locator('span')).toHaveClass(/bg-green-500/)
    await expect(genDot.locator('span')).toHaveClass(/bg-green-500/)
    await expect(hookDot.locator('span')).toHaveClass(/bg-green-500/)
  }
})
