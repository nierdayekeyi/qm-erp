// 从JDY批量提取dash页面的表格字段
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const SCREENSHOT_DIR = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const OUT_FILE = path.join(SCREENSHOT_DIR, 'dash-field-structures.json');
const PROFILE_DIR = path.join(__dirname, '.jdy-browser-profile');
const LOGIN_URL = 'https://www.jiandaoyun.com/signin';

async function extractFields() {
  const browser = await chromium.launch({
    headless: false,
    args: ['--start-maximized']
  });

  let context;
  try {
    context = await browser.newContext({
      storageState: path.join(PROFILE_DIR, 'storage-state.json')
    });
  } catch (e) {
    context = await browser.newContext();
  }

  const page = await context.newPage();
  page.setDefaultTimeout(8000);

  await page.goto(`https://www.jiandaoyun.com/app/${APP_ID}`, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(2000);

  const url = page.url();
  if (url.includes('signin') || url.includes('login')) {
    console.log('需要登录...');
    await page.goto(LOGIN_URL);
    await page.waitForTimeout(2000);
    try {
      await page.fill('input[placeholder*="手机"]', '15558918886');
      await page.fill('input[type="password"]', 'liwr1045');
      await page.click('button:has-text("登录")');
      await page.waitForURL(/app\//, { timeout: 15000 });
      console.log('登录成功!');
      fs.mkdirSync(PROFILE_DIR, { recursive: true });
      await context.storageState({ path: path.join(PROFILE_DIR, 'storage-state.json') });
    } catch (e) {
      console.log('登录失败:', e.message);
      await browser.close();
      return;
    }
  } else {
    console.log('已登录，当前URL:', url);
  }

  await page.waitForTimeout(3000);

  const entries = JSON.parse(fs.readFileSync(
    path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots', 'all-entries-named.json'), 'utf8'
  ));
  const dashEntries = entries.filter(e => e.type === 'dash');
  console.log(`共${dashEntries.length}个dash页面`);

  const results = [];

  for (let i = 0; i < dashEntries.length; i++) {
    const entry = dashEntries[i];
    process.stdout.write(`[${i + 1}/${dashEntries.length}] ${entry.name}... `);

    try {
      const targetUrl = `https://www.jiandaoyun.com/_/app/${APP_ID}/entry/${entry.id}`;
      await page.goto(targetUrl);
      await page.waitForTimeout(4000);

      const fields = await page.evaluate(() => {
        const headers = [];
        const ths = document.querySelectorAll('th, [class*="header-cell"], [class*="column-header"], .jd-table th, table thead th');
        ths.forEach(th => {
          const text = th.textContent?.trim();
          if (text && text.length > 0 && text.length < 30) headers.push(text);
        });
        return [...new Set(headers)];
      });

      const mainText = await page.evaluate(() => {
        const el = document.querySelector('.content, main, #app, [class*="content-area"], [class*="dashboard"]');
        return (el ? el.innerText : document.body.innerText).slice(0, 500);
      });

      console.log(`OK 字段:${fields.length} ${fields.slice(0,4).join(',')}`);

      results.push({
        idx: i + 1,
        name: entry.name,
        id: entry.id,
        fields,
        textPreview: mainText.slice(0, 300),
      });
    } catch (err) {
      console.log(`ERR: ${err.message.slice(0, 80)}`);
      results.push({ idx: i + 1, name: entry.name, id: entry.id, error: err.message });
    }

    if ((i + 1) % 10 === 0) {
      fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2), 'utf8');
      console.log(`已保存进度: ${i + 1}/${dashEntries.length}`);
    }
  }

  fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2), 'utf8');
  console.log(`完成! ${results.length}条 -> ${OUT_FILE}`);
  await browser.close();
}

extractFields().catch(console.error);
