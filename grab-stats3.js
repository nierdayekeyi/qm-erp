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
  console.log('LOGIN OK');

  // Go to correct app URL (with hash)
  await page.goto('https://www.jiandaoyun.com/dashboard#/app/69b9093170ed57cfc8a431cf', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);
  console.log('App URL:', page.url());

  // Save menu screenshot
  await page.screenshot({ path: path.join(OUT, '00-app-menu.png'), fullPage: true });
  const bodyText = await page.evaluate(() => document.body.innerText);
  console.log('App text:\n', bodyText.slice(0, 3000));
  fs.writeFileSync(path.join(OUT, 'app-text.txt'), bodyText);

  // Find all links/menu items
  const menuLinks = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a, [role="treeitem"], [role="menuitem"]'))
      .map(el => ({ tag: el.tagName, text: el.innerText.trim(), href: el.href || el.getAttribute('data-href') || '' }))
      .filter(x => x.text.length > 0 && x.text.length < 50)
      .slice(0, 200);
  });
  console.log('\nMenu links:', JSON.stringify(menuLinks, null, 2));
  fs.writeFileSync(path.join(OUT, 'menu-links.json'), JSON.stringify(menuLinks, null, 2));

  // Click 销售统计 section and capture children
  // Try to expand and find stat-related items
  const statItems = menuLinks.filter(m => m.text.includes('销售') || m.text.includes('统计') || m.text.includes('订货') || m.text.includes('退货'));
  console.log('\nStat-related items:', JSON.stringify(statItems, null, 2));

  await browser.close();
  console.log('\nDone!');
})().catch(e => console.error('ERROR:', e.message));
