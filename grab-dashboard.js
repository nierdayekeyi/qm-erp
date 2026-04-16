const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '.workbuddy', 'screenshots', 'stats');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Login
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  if (page.url().includes('signin')) { console.log('LOGIN FAILED'); await browser.close(); return; }
  console.log('LOGIN OK URL:', page.url());

  // Go to dashboard and find the app link
  await page.goto('https://www.jiandaoyun.com/dashboard', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, 'dashboard.png'), fullPage: true });
  const links = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a')).map(a => ({ href: a.href, text: a.innerText.trim() })).slice(0, 100);
  });
  console.log('Links:', JSON.stringify(links, null, 2));

  await browser.close();
})().catch(e => console.error('ERROR:', e.message));
