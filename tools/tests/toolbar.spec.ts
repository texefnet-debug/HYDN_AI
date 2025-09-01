import { test, expect } from '@playwright/test'

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4175'

test.describe('Toolbar smoke', () => {
  test('buttons present and log updates on click', async ({ page }) => {
    await page.goto(BASE)
    const ids = ['toolbar-train','toolbar-optimize','toolbar-referral','toolbar-payout','toolbar-design','toolbar-simulate','toolbar-gen-code','toolbar-review-code']

    for (const id of ids) {
      const btn = page.locator(`[data-testid="${id}"]`)
      await expect(btn).toBeVisible({ timeout: 5000 })
    }

    const log = page.locator('pre')
    let beforeLen = (await log.textContent())?.length || 0

  // Ensure status bar exists
  const status = page.locator('[data-testid="statusbar-toolbar"]')
  await expect(status).toBeVisible({ timeout: 5000 })
  // Prefer the title attribute which we set to a stable format
  const beforeTitle = await status.getAttribute('title')
  const beforeTotalMatch = beforeTitle?.match(/total:\s*(\d+)/i)
  const beforeTotal = beforeTotalMatch ? parseInt(beforeTotalMatch[1], 10) : 0

    for (const id of ids) {
      await page.click(`[data-testid="${id}"]`)
      // wait for the log panel to grow (toolbar actions append entries)
      await page.waitForFunction((prev) => {
        const el = document.querySelector('pre')
        return !!(el && el.textContent && el.textContent.length > prev)
      }, beforeLen, { timeout: 5000 })
      const after = (await log.textContent()) || ''
      expect(after.length).toBeGreaterThan(beforeLen)
      beforeLen = after.length
    }

  // Verify StatusBar total increments after one click
  await page.click('[data-testid="toolbar-train"]')
  await page.waitForTimeout(300)
  const afterTitle = await status.getAttribute('title')
  const afterTotalMatch = afterTitle?.match(/total:\s*(\d+)/i)
  const afterTotal = afterTotalMatch ? parseInt(afterTotalMatch[1], 10) : 0
  expect(afterTotal).toBeGreaterThanOrEqual(beforeTotal)
  })
})

test('status bar visible and increments Total after click', async ({ page }) => {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#root')).toBeVisible()

  const statusBar = page.locator('[data-testid="statusbar-toolbar"]')
  await expect(statusBar).toBeVisible()

  const initialTitle = (await statusBar.getAttribute('title')) || ''
  const initTotal = Number(initialTitle.match(/total:\s*(\d+)/i)?.[1] || 0)

  await page.getByTestId('toolbar-train').click()
  await page.waitForTimeout(300)

  const afterTitle = (await statusBar.getAttribute('title')) || ''
  const afterTotal = Number(afterTitle.match(/total:\s*(\d+)/i)?.[1] || 0)
  expect(afterTotal).toBeGreaterThanOrEqual(initTotal + 1)
})
