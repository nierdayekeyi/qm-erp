// 通过点击侧边栏菜单提取JDY dash页面的表格字段
// 基于已验证可行的 screenshot-by-click.js 策略
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const SCREENSHOT_DIR = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const OUT_FILE = path.join(SCREENSHOT_DIR, 'dash-field-structures.json');

async function extractFields() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);

  console.log('打开简道云登录页...');
  await page.goto('https://www.jiandaoyun.com/signin');
  await page.waitForTimeout(2000);

  // 登录
  try {
    await page.fill('input[placeholder*="手机"]', '15558918886');
    await page.fill('input[type="password"]', 'liwr1045');
    await page.click('button:has-text("登录")');
    await page.waitForURL(/app\//, { timeout: 15000 });
    console.log('登录成功!');
  } catch (e) {
    console.log('登录可能已缓存:', e.message);
  }

  // 等待SPA初始化
  await page.waitForTimeout(3000);

  // 读取entries
  const entries = JSON.parse(fs.readFileSync(
    path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots', 'all-entries-named.json'), 'utf8'
  ));
  const dashEntries = entries.filter(e => e.type === 'dash');
  console.log(`共${dashEntries.length}个dash页面待提取`);

  // 获取侧边栏所有菜单链接
  const menuLinks = await page.evaluate(() => {
    // 寻找侧边栏中的菜单链接
    const sidebar = document.querySelector('aside, nav, [class*="sidebar"], [class*="menu"], [class*="nav"]');
    if (!sidebar) return [];
    const links = Array.from(sidebar.querySelectorAll('a[href], span[role="button"], div[role="button"]'));
    return links.map(l => ({
      text: l.innerText?.trim().slice(0, 50) || '',
      href: l.getAttribute('href') || '',
      className: l.className || '',
    }));
  });
  console.log(`侧边栏菜单项: ${menuLinks.length}`);

  // 展开侧边栏所有分组
  const expandBtns = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('[class*="chevron"], [class*="arrow"], [class*="expand"], [class*="collapse"], [aria-label*="展开"], [aria-label*="折叠"]'));
    return btns.map(b => b.className).slice(0, 10);
  });
  console.log('展开按钮:', expandBtns.slice(0, 5));

  const results = [];

  // 对每个dash entry，通过点击对应的菜单项来访问
  // 先收集所有可见的菜单链接
  for (let i = 0; i < dashEntries.length; i++) {
    const entry = dashEntries[i];
    process.stdout.write(`[${i + 1}/${dashEntries.length}] ${entry.name}... `);

    try {
      // 尝试通过URL直接访问（使用SPA的entry路由）
      // JDY的SPA支持 /entry/{entryId} 路由
      await page.goto(`https://www.jiandaoyun.com/entry/${entry.id}`);
      await page.waitForTimeout(3000);

      // 提取字段
      const fields = await page.evaluate(() => {
        const headers = [];
        const selectors = [
          'th', '.jd-table th', 'table th',
          '[class*="header-cell"]', '[class*="column-header"]',
          '[class*="thead"] th', '.ant-table th',
        ];
        selectors.forEach(sel => {
          document.querySelectorAll(sel).forEach(el => {
            const t = el.textContent?.trim();
            if (t && t.length > 0 && t.length < 25) headers.push(t);
          });
        });
        return [...new Set(headers)];
      });

      const textPreview = await page.evaluate(() => {
        const body = document.body.innerText || '';
        return body.slice(0, 400);
      });

      const rowCount = await page.evaluate(() => {
        return document.querySelectorAll('tbody tr, table tr').length;
      });

      console.log(`OK(${rowCount}行) 字段:${fields.length}个: ${fields.slice(0, 5).join('|')}`);

      results.push({
        idx: i + 1,
        name: entry.name,
        id: entry.id,
        fields,
        rowCount,
        textPreview,
      });

    } catch (err) {
      console.log(`ERR: ${err.message.slice(0, 60)}`);
      results.push({
        idx: i + 1,
        name: entry.name,
        id: entry.id,
        error: err.message.slice(0, 100),
      });
    }

    if ((i + 1) % 10 === 0) {
      fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2), 'utf8');
      console.log(`已保存: ${i + 1}/${dashEntries.length}`);
    }
  }

  fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2), 'utf8');
  console.log(`完成! 结果: ${OUT_FILE}`);
  await browser.close();
}

extractFields().catch(console.error);
