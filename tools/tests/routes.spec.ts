import { test, expect } from '@playwright/test'

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4175'

// Helper to client-navigate without server deep-linking
async function clientNav(page: any, path: string) {
  await page.evaluate((p) => {
    window.history.pushState(null, '', p)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, path)
}

test.describe('Routes (client nav)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL + '/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('#root')).toBeVisible()
  })

  const targets = ['/', '/training-gym', '/generators', '/referrals', '/this-route-should-404']

  for (const path of targets) {
    test(`client navigates to ${path}`, async ({ page }) => {
      const errors: string[] = []

      page.on('pageerror', (err) => errors.push(`pageerror: ${String(err)}`))
      page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console: ${msg.text()}`) })

      if (path === '/') {
        await page.waitForTimeout(150)
      } else {
        await clientNav(page, path)
      }

      await expect(page.locator('#root')).toBeVisible()
      await page.waitForTimeout(300)

      const hasTypeError = errors.some(e => /TypeError/i.test(e))
      expect.soft(hasTypeError, `JS TypeError detected on route ${path}\n${errors.join('\n')}`).toBeFalsy()
    })
  }
})
