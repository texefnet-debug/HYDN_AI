// tools/god/skills/playwright_test.cjs
const fs = require('fs')
const path = require('path')

function run(params){
  const url = params.url || 'http://localhost:8080/'
  const outDir = path.resolve(process.cwd(), 'tools', 'tests')
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })
  const code = `//@ts-check\nimport { test, expect } from '@playwright/test'\n\ntest('smoke homepage', async ({ page }) => {\n  await page.goto('${url}')\n  await expect(page.locator('#root')).toBeVisible()\n})\n`
  const dest = path.join(outDir, 'smoke.spec.ts')
  fs.writeFileSync(dest, code, 'utf8')
  return { created: dest }
}

module.exports = { run }

