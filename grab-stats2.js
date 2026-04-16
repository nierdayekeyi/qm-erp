const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '.workbuddy', 'screenshots', 'stats');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Login
  console.log('Logging in...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  if (page.url().includes('signin')) {
    console.log('LOGIN FAILED'); await browser.close(); return;
  }
  console.log('LOGIN OK, URL:', page.url());

  // Go to app dashboard
  await page.goto('https://www.jiandaoyun.com/app/69b9093170ed57cfc8a431cf', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);

  // Get page text content
  const bodyText = await page.evaluate(() => document.body.innerText);
  console.log('Page text (first 3000 chars):\n', bodyText.slice(0, 3000));

  // Save full text
  fs.writeFileSync(path.join(OUT, 'app-text.txt'), bodyText);

  await browser.close();
})().catch(e => console.error('ERROR:', e.message));
