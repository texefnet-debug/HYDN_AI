const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

async function findProfiles() {
  const localApp = process.env.LOCALAPPDATA || '';
  const candidates = [
    path.join(localApp, 'Google', 'Chrome', 'User Data', 'Default'),
    path.join(localApp, 'Microsoft', 'Edge', 'User Data', 'Default'),
    path.join(localApp, 'BraveSoftware', 'Brave-Browser', 'User Data', 'Default')
  ];
  return candidates.filter(p => fs.existsSync(p));
}

async function main() {
  const profiles = await findProfiles();
  if (!profiles || profiles.length === 0) {
    console.error('No Chrome/Edge profile folders found in expected locations.');
    console.error('Looked in LOCALAPPDATA for Google Chrome / Edge / Brave Default profiles.');
    process.exit(2);
  }

  const profile = profiles[0];
  console.log('Using profile:', profile);

  // Use a timestamped temp dir to avoid clobbering original; but to read cookies we must point to actual profile.
  // We'll attempt to open the real profile; if it's locked (Chrome running) Playwright may fail.
  try {
    const context = await chromium.launchPersistentContext(profile, { headless: true, args: ['--no-sandbox'] });
    const page = await context.newPage();
    console.log('Opening Gmail to ensure cookies present...');
    await page.goto('https://mail.google.com/', { waitUntil: 'networkidle', timeout: 30000 }).catch(e => {});

  console.log('Collecting all cookies from profile...');
  const cookies = await context.cookies();
  const out = path.join(__dirname, 'gmail_cookies.json');
  fs.writeFileSync(out, JSON.stringify(cookies, null, 2), 'utf8');
  console.log('Exported', cookies.length, 'cookies to', out);

    await context.close();
    process.exit(0);
  } catch (err) {
    console.error('Failed to open profile or export cookies:', err && err.message || err);
    console.error('If Chrome is running, quit it and retry, or provide a cookie JSON to tools/gmail_cookies.json');
    process.exit(3);
  }
}

main();
