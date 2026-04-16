/**
 * 全量抓取简道云「乔麦_26年夏」所有表单页面截图
 * 流程：
 * 1. 登录 → 2. 进入应用 → 3. 遍历菜单截图 → 4. 拉取每个表单的 schema API
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const MENU_OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots', 'menu-list.json');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

fs.mkdirSync(OUT, { recursive: true });

// 登录凭证
const CREDENTIALS = {
  phone: '15558918886',
  password: 'liwr1045',
  appId: '69b9093170ed57cfc8a431cf'
};

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function login(page) {
  console.log('[1/4] 登录中...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[placeholder="手机号/邮箱"]', CREDENTIALS.phone);
  await page.fill('input[placeholder="密码"]', CREDENTIALS.password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  if (page.url().includes('signin')) {
    throw new Error('LOGIN FAILED');
  }
  console.log('[1/4] 登录成功');
}

async function getAllMenuItems(page) {
  console.log('[2/4] 拉取菜单结构...');
  await page.goto(`https://www.jiandaoyun.com/app/${CREDENTIALS.appId}`, {
    waitUntil: 'networkidle',
    timeout: 60000
  });
  await sleep(3000);

  // 展开所有分组
  let expandCount = 0;
  for (let i = 0; i < 20; i++) {
    const collapsed = await page.$$('div[class*="collapsed"], div[class*="fold"], span[class*="arrow-right"], i[class*="arrow"]');
    if (collapsed.length === 0) break;
    for (const el of collapsed.slice(0, 5)) {
      try {
        await el.click({ timeout: 2000 });
        expandCount++;
      } catch {}
    }
    await sleep(500);
    if (expandCount > 50) break;
  }

  // 提取菜单文本
  const menuItems = await page.evaluate(() => {
    const items = [];
    // 尝试多种选择器
    const selectors = [
      'a[href*="/entry/"]',
      'a[href*="/report/"]',
      'div[role="menuitem"]',
      '[class*="menu-item"] a',
      '[class*="nav-item"] a',
      'aside a',
      '[class*="sidebar"] a',
      '[class*="nav"] a'
    ];
    for (const sel of selectors) {
      const els = document.querySelectorAll(sel);
      els.forEach(el => {
        const text = el.innerText?.trim();
        const href = el.href || el.getAttribute('href') || '';
        if (text && (href.includes('/entry/') || href.includes('/report/') || href.includes('/process/'))) {
          items.push({ text, href, type: href.includes('/report/') ? 'report' : 'entry' });
        }
      });
    }
    return items;
  });

  if (menuItems.length === 0) {
    // fallback: 截图看页面结构
    await page.screenshot({ path: path.join(OUT, 'menu-debug.png') });
    console.log('菜单提取失败，已截图 debug，尝试 snapshot...');
    const snap = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('*')).slice(-100).map(el => ({
        tag: el.tagName,
        cls: el.className?.substring(0, 80),
        href: el.href || el.getAttribute('href'),
        text: el.innerText?.substring(0, 30)
      })).filter(e => e.href || e.text);
    });
    console.log('snapshot items:', JSON.stringify(snap.slice(0, 30), null, 2));
    return [];
  }

  const unique = [];
  const seen = new Set();
  for (const item of menuItems) {
    if (!seen.has(item.href)) {
      seen.add(item.href);
      unique.push(item);
    }
  }

  fs.writeFileSync(MENU_OUT, JSON.stringify(unique, null, 2), 'utf-8');
  console.log(`[2/4] 菜单获取完成，共 ${unique.length} 个菜单项`);
  console.log('菜单列表:', unique.map(i => i.text).join(', '));
  return unique;
}

async function screenshotEveryMenuItem(page, menuItems) {
  console.log('[3/4] 遍历截图每个菜单项...');

  // 先记录当前
  await page.screenshot({ path: path.join(OUT, 'app-home.png') });

  for (let i = 0; i < menuItems.length; i++) {
    const item = menuItems[i];
    const safeName = item.text.replace(/[/\\:*?"<>|]/g, '_').substring(0, 40);
    const screenshotPath = path.join(OUT, `${String(i).padStart(3, '0')}_${safeName}.png`);
    const schemaPath = path.join(OUT, '..', 'api-schema', `${safeName}.json`);

    console.log(`  [${i + 1}/${menuItems.length}] ${item.text} → ${screenshotPath}`);

    try {
      await page.goto(item.href, { waitUntil: 'networkidle', timeout: 30000 });
      await sleep(2000);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`    ✓ 截图完成`);
    } catch (e) {
      console.log(`    ✗ 截图失败: ${e.message}`);
      // 尝试截一个错误图
      try {
        await page.screenshot({ path: screenshotPath.replace('.png', '_error.png') });
      } catch {}
    }

    // 每个菜单截完等一下，避免过快
    await sleep(500);
  }
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: EDGE_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  try {
    await login(page);
    const menuItems = await getAllMenuItems(page);

    if (menuItems.length > 0) {
      await screenshotEveryMenuItem(page, menuItems);
    }

    console.log('[4/4] 截图任务完成！');
    console.log('截图目录:', OUT);
  } catch (e) {
    console.error('ERROR:', e.message);
  } finally {
    await browser.close();
  }
}

main();
