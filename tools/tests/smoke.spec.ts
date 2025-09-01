//@ts-check
import { test, expect } from '@playwright/test'

test('smoke homepage', async ({ page }) => {
  await page.goto('http://localhost:8080/')
  await expect(page.locator('#root')).toBeVisible()
})
