import { test, expect } from '@playwright/test';
import { createRequire } from 'module';

test('routing + basic a11y attributes', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'Training Gym' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Generators' })).toBeVisible();

  await page.getByRole('link', { name: 'Training Gym' }).click();
  await expect(page).toHaveURL(/\/gym$/);
});

test('axe a11y audit has no critical violations', async ({ page }) => {
  await page.goto('/');
  // inject axe from node_modules
  const require = createRequire(import.meta.url);
  const axePath = require.resolve('axe-core/axe.min.js');
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async () => {
    interface Axe { run: (root: Document, opts: unknown) => Promise<{ violations: Array<{ id?: string; impact?: string }> }> }
    // axe injected at runtime
    const axe = (window as unknown as { axe: Axe }).axe
    return await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })
  });
  expect(result.violations.filter((v) => v.impact === 'critical')).toHaveLength(0);
});
