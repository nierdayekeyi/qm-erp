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
  console.log('LOGIN OK');

  // Go to app
  await page.goto('https://www.jiandaoyun.com/app/69b9093170ed57cfc8a431cf', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, '00-app-menu.png'), fullPage: true });
  console.log('App menu saved');

  // Helper: find and click sidebar menu item by text
  async function clickMenu(text) {
    try {
      const el = await page.locator(`text="${text}"`).first();
      if (await el.isVisible()) {
        await el.click();
        await page.waitForTimeout(2000);
        return true;
      }
    } catch (e) {}
    return false;
  }

  // 1. 订货汇总表
  if (await clickMenu('订货汇总表')) {
    await page.screenshot({ path: path.join(OUT, '01-订货汇总表.png'), fullPage: true });
    console.log('订货汇总表 saved');
  }

  // 2. 订货汇总表-财务
  if (await clickMenu('订货汇总表-财务')) {
    await page.screenshot({ path: path.join(OUT, '02-订货汇总表-财务.png'), fullPage: true });
    console.log('订货汇总表-财务 saved');
  }

  // 3. 订货明细表
  if (await clickMenu('订货明细表')) {
    await page.screenshot({ path: path.join(OUT, '03-订货明细表.png'), fullPage: true });
    console.log('订货明细表 saved');
  }

  // 4. 订货明细表-财务
  if (await clickMenu('订货明细表-财务')) {
    await page.screenshot({ path: path.join(OUT, '04-订货明细表-财务.png'), fullPage: true });
    console.log('订货明细表-财务 saved');
  }

  // 5. 销售汇总表
  if (await clickMenu('销售汇总表')) {
    await page.screenshot({ path: path.join(OUT, '05-销售汇总表.png'), fullPage: true });
    console.log('销售汇总表 saved');
  }

  // 6. 销售汇总表-财务
  if (await clickMenu('销售汇总表-财务')) {
    await page.screenshot({ path: path.join(OUT, '06-销售汇总表-财务.png'), fullPage: true });
    console.log('销售汇总表-财务 saved');
  }

  // 7. 销售明细表
  if (await clickMenu('销售明细表')) {
    await page.screenshot({ path: path.join(OUT, '07-销售明细表.png'), fullPage: true });
    console.log('销售明细表 saved');
  }

  // 8. 销售明细表-财务
  if (await clickMenu('销售明细表-财务')) {
    await page.screenshot({ path: path.join(OUT, '08-销售明细表-财务.png'), fullPage: true });
    console.log('销售明细表-财务 saved');
  }

  // 9. 退货汇总表
  if (await clickMenu('退货汇总表')) {
    await page.screenshot({ path: path.join(OUT, '09-退货汇总表.png'), fullPage: true });
    console.log('退货汇总表 saved');
  }

  // 10. 退货汇总表-财务
  if (await clickMenu('退货汇总表-财务')) {
    await page.screenshot({ path: path.join(OUT, '10-退货汇总表-财务.png'), fullPage: true });
    console.log('退货汇总表-财务 saved');
  }

  // 11. 退货明细表
  if (await clickMenu('退货明细表')) {
    await page.screenshot({ path: path.join(OUT, '11-退货明细表.png'), fullPage: true });
    console.log('退货明细表 saved');
  }

  // 12. 退货明细表-财务
  if (await clickMenu('退货明细表-财务')) {
    await page.screenshot({ path: path.join(OUT, '12-退货明细表-财务.png'), fullPage: true });
    console.log('退货明细表-财务 saved');
  }

  // Also capture table headers by extracting text
  const results = [];
  const pages = ['订货汇总表','订货汇总表-财务','订货明细表','订货明细表-财务','销售汇总表','销售汇总表-财务','销售明细表','销售明细表-财务','退货汇总表','退货汇总表-财务','退货明细表','退货明细表-财务'];

  for (const pg of pages) {
    try {
      const clicked = await clickMenu(pg);
      if (clicked) {
        await page.waitForTimeout(1500);
        // Extract table headers
        const headers = await page.evaluate(() => {
          const ths = document.querySelectorAll('th');
          return Array.from(ths).map(th => th.textContent.trim()).filter(Boolean);
        });
        results.push({ page: pg, headers, url: page.url() });
        console.log(`${pg} headers:`, headers.join(', '));
      }
    } catch(e) { console.log(`${pg}: ERROR - ${e.message}`); }
  }

  // Save results as JSON
  fs.writeFileSync(path.join(OUT, 'headers.json'), JSON.stringify(results, null, 2));
  console.log('\nAll done! Screenshots and headers saved to', OUT);

  await browser.close();
})().catch(e => console.error('ERROR:', e.message));
