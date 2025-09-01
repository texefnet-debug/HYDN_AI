import { test, expect } from '@playwright/test';
import fs from 'fs';
import { createRequire } from 'module';

// Minimal smoke: navigate to homepage, wait for server status elements, inject axe and run a11y checks
test('homepage smoke + a11y', async ({ page }) => {
  await page.goto('/');
  // wait for ServerStatus indicator (approx selector used in project)
  await page.waitForSelector('[data-testid="server-status"]', { timeout: 5000 }).catch(()=>{});

  // inject axe-core
  const require = createRequire(import.meta.url);
  const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
      // axe is injected at runtime by addScriptTag
      interface Axe { run: (root: Document, opts: unknown) => Promise<{ violations: Array<{ id?: string; impact?: string }> }>; }
      const axe = (window as unknown as { axe: Axe }).axe;
      return await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } });
  });
  // require zero critical violations (allowing non-critical warnings)
    const critical = result.violations.filter((v) => v.impact === 'critical');
  expect(critical.length).toBe(0);
});
