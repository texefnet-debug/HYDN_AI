import { chromium } from 'playwright';

const url = process.argv[2] || 'http://localhost:4173';
const slowMo = Number(process.env.SLOW_MO || 250);

(async () => {
  console.log(`Launching headed Chromium (slowMo=${slowMo}) and opening ${url}`);
  const browser = await chromium.launch({ headless: false, slowMo });
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', msg => {
    try {
      console.log('[console]', msg.type(), msg.text());
    } catch (e) {
      console.log('[console] (err reading message)');
    }
  });

  page.on('pageerror', err => console.error('[pageerror]', err.message));
  page.on('requestfailed', req => console.warn('[requestfailed]', req.url(), req.failure()?.errorText));

  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    console.log('Page loaded. Browser will stay open until you press ENTER in this terminal.');
  } catch (e) {
    console.error('Failed to navigate:', e.message);
  }

  // Keep process running until user presses Enter
  process.stdin.resume();
  process.stdin.setEncoding('utf8');
  console.log('Press ENTER to close the browser and exit.');
  process.stdin.on('data', async () => {
    console.log('Closing browser...');
    await browser.close();
    process.exit(0);
  });
})();
