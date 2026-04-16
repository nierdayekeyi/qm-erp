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

  // Go to app
  await page.goto('https://www.jiandaoyun.com/dashboard#/app/69b9093170ed57cfc8a431cf', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);

  // Helper: click text and wait
  async function clickText(text, timeout = 3000) {
    try {
      await page.locator(`text="${text}"`).first().click({ timeout });
      await page.waitForTimeout(2000);
      return true;
    } catch (e) { return false; }
  }

  // Capture app menu (before expand)
  await page.screenshot({ path: path.join(OUT, '00-menu-before.png'), fullPage: true });

  // Expand 销售统计
  await clickText('销售统计', 5000);
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '01-salesStats-expanded.png'), fullPage: true });
  console.log('销售统计 expanded, screenshot saved');

  // Get expanded items under 销售统计
  let bodyText = await page.evaluate(() => document.body.innerText);
  // Find all text items
  const allItems = bodyText.split('\n').filter(t => t.trim().length > 0 && t.trim().length < 50);
  console.log('All visible items:', JSON.stringify(allItems));

  // Pages to screenshot
  const targets = [
    '订货汇总表', '订货明细表', '销售汇总表', '销售明细表',
    '退货汇总表', '退货明细表'
  ];

  for (const t of targets) {
    try {
      const clicked = await clickText(t, 5000);
      if (clicked) {
        await page.waitForTimeout(2000);
        const safeName = t.replace(/[/-]/g, '_');
        await page.screenshot({ path: path.join(OUT, `02_${safeName}.png`), fullPage: true });

        // Extract table headers
        const headers = await page.evaluate(() => {
          const ths = document.querySelectorAll('th');
          return Array.from(ths).map(th => th.textContent.trim()).filter(Boolean);
        });
        console.log(`\n${t} headers:`, headers.join(' | '));
        fs.appendFileSync(path.join(OUT, 'all-headers.txt'), `=== ${t} ===\n${headers.join('\n')}\n\n`);
      } else {
        console.log(`${t}: NOT FOUND`);
      }
    } catch (e) { console.log(`${t}: ERROR ${e.message}`); }
  }

  // Now expand 销售统计-财务
  await clickText('销售统计-财务', 5000);
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '03-salesStatsFinance-expanded.png'), fullPage: true });
  console.log('\n销售统计-财务 expanded');

  bodyText = await page.evaluate(() => document.body.innerText);
  const items2 = bodyText.split('\n').filter(t => t.trim().length > 0 && t.trim().length < 50);
  console.log('Visible items after 销售统计-财务 expand:', JSON.stringify(items2));

  const targets2 = [
    '订货汇总表-财务', '订货明细表-财务', '销售汇总表-财务', '销售明细表-财务',
    '退货汇总表-财务', '退货明细表-财务'
  ];

  for (const t of targets2) {
    try {
      const clicked = await clickText(t, 5000);
      if (clicked) {
        await page.waitForTimeout(2000);
        const safeName = t.replace(/[/-]/g, '_');
        await page.screenshot({ path: path.join(OUT, `04_${safeName}.png`), fullPage: true });

        const headers = await page.evaluate(() => {
          const ths = document.querySelectorAll('th');
          return Array.from(ths).map(th => th.textContent.trim()).filter(Boolean);
        });
        console.log(`\n${t} headers:`, headers.join(' | '));
        fs.appendFileSync(path.join(OUT, 'all-headers.txt'), `=== ${t} ===\n${headers.join('\n')}\n\n`);
      } else {
        console.log(`${t}: NOT FOUND`);
      }
    } catch (e) { console.log(`${t}: ERROR ${e.message}`); }
  }

  console.log('\nAll screenshots saved to', OUT);
  await browser.close();
})().catch(e => console.error('ERROR:', e.message));
