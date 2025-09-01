const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:8080/');
  await page.waitForTimeout(1200);
  const links = await page.$$eval('a', as => as.map(a=>a.textContent && a.textContent.trim()).filter(Boolean));
  console.log('LINKS', links);
  await browser.close();
})();

