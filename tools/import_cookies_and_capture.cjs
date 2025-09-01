const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

async function main() {
  // Accept flags like --headful; choose first non-flag arg as cookie file if provided
  const argv = process.argv.slice(2);
  const cookieArg = argv.find(a => !a.startsWith('--'));
  const cookieFile = cookieArg ? path.resolve(cookieArg) : path.join(__dirname, 'gmail_cookies.json');
  console.log('Using cookie file:', cookieFile);
  if (!fs.existsSync(cookieFile)) {
    console.error('\nCookie file not found. Create a JSON file at:\n ', cookieFile, '\nFormat: an array of cookie objects with at least name, value and domain (Playwright/Chrome cookie format). Example:\n[\n  { "name": "SID", "value": "...", "domain": ".google.com", "path": "/", "expires": -1, "httpOnly": true, "secure": true, "sameSite": "Lax" }\n]\n');
    process.exit(2);
  }

  let cookies;
  try {
    cookies = JSON.parse(fs.readFileSync(cookieFile, 'utf8'));
  } catch (err) {
    console.error('Failed to parse cookie file:', err && err.message || err);
    process.exit(2);
  }

  if (!Array.isArray(cookies) || cookies.length === 0) {
    console.error('Cookie file is empty or not an array.');
    process.exit(2);
  }

  // Validate minimal cookie shape
  const valid = cookies.every(c => c && c.name && c.value && (c.domain || c.url));
  if (!valid) {
    console.error('Cookies must include name, value and domain or url for each entry.');
    process.exit(2);
  }

  const outPng = path.join(__dirname, 'gmail_signed_in.png');
  const outLog = path.join(__dirname, 'gmail_console.log');

  const headful = process.argv.includes('--headful');
  const browser = await chromium.launch({ headless: !headful });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

  // Prepare console log capture
  const logs = [];
  const page = await context.newPage();
  page.on('console', msg => {
    const text = `[${msg.type()}] ${msg.text()}`;
    logs.push(text);
    console.log('PAGE:', text);
  });

  try {
    // Playwright requires cookies to include either url or domain+path
    // We'll normalize cookies: if domain present, keep; if no path, default '/'
    const normalized = cookies.map(c => {
      const copy = Object.assign({}, c);
      if (!copy.path) copy.path = '/';
      // If expires is -1 or null, remove it (Playwright uses undefined for session cookies)
      if (copy.expires === -1 || copy.expires === null) delete copy.expires;
      return copy;
    });

    console.log('Adding', normalized.length, 'cookies to context...');
    await context.addCookies(normalized);

    console.log('Navigating to Gmail...');
    await page.goto('https://mail.google.com/', { waitUntil: 'networkidle', timeout: 30000 });

    if (headful) {
      console.log('Headful mode: pausing 25s for manual inspection before screenshot...');
      await new Promise(r => setTimeout(r, 25000));
    }

    console.log('Taking screenshot to', outPng);
    await page.screenshot({ path: outPng, fullPage: true });

    fs.writeFileSync(outLog, logs.join('\n') + '\n', 'utf8');
    console.log('Console log written to', outLog);

    console.log('Done — check screenshot and logs.');
    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('Capture failed:', err && err.message || err);
    try { await browser.close(); } catch (e) {}
    process.exit(3);
  }
}

main();
