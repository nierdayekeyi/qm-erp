/**
 * Playwright 完整流程：
 * 1. 登录 → 2. 进应用 → 3. 提取菜单 → 4. 遍历每个菜单截图 → 5. 拉 API schema
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const https = require('https');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT_SS = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const OUT_SCHEMA = path.join(__dirname, '.workbuddy', 'jiandaoyun-api');
const OUT_DATA = path.join(__dirname, '.workbuddy', 'jiandaoyun-api', 'data');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

fs.mkdirSync(OUT_SS, { recursive: true });
fs.mkdirSync(OUT_SCHEMA, { recursive: true });
fs.mkdirSync(OUT_DATA, { recursive: true });

// 带 Authorization header 的 HTTPS 请求
function apiReq(method, pathname, body, token) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (data) headers['Content-Length'] = Buffer.byteLength(data);
    const opts = { hostname: 'www.jiandaoyun.com', path: pathname, method, headers };
    const req = https.request(opts, res => {
      let raw = ''; res.on('data', c => raw += c);
      res.on('end', () => { try { resolve(JSON.parse(raw)); } catch { resolve({ raw }); } });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function safeName(name) {
  return (name || 'unknown').replace(/[/\\:*?"<>|]/g, '_').substring(0, 50);
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: EDGE });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // --- 登录 ---
  console.log('[1] 登录中...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.click('button');
  await page.waitForURL('**/dashboard**', { timeout: 15000 });
  console.log('[1] ✓ 登录成功:', page.url());
  await page.screenshot({ path: path.join(OUT_SS, '00_dashboard.png') });

  // --- 从 dashboard 提取 API token ---
  const authToken = await page.evaluate(() => {
    // 尝试从 localStorage/sessionStorage 提取
    const keys = [...Object.keys(localStorage), ...Object.keys(sessionStorage)];
    for (const k of keys) {
      try {
        const v = localStorage[k] || sessionStorage[k];
        if (v && (v.includes('token') || v.includes('auth') || v.includes('Authorization'))) {
          const parsed = JSON.parse(v);
          return parsed.token || parsed.access_token || parsed.authToken || parsed.JDY_TOKEN || null;
        }
      } catch {}
    }
    return null;
  });

  // 也尝试从 cookie 提取 auth_token
  const cookies = await context.cookies();
  const authCookie = cookies.find(c => c.name === 'auth_token');
  console.log('[1] auth_token cookie:', authCookie ? authCookie.value.substring(0, 50) + '...' : 'NOT FOUND');

  // 从页面 JS 变量提取 token
  const pageToken = await page.evaluate(() => {
    // 全局搜索 token
    for (const key in window) {
      try {
        const val = window[key];
        if (val && typeof val === 'object') {
          const str = JSON.stringify(val);
          if (str.includes('"token"') && str.length < 5000) {
            const m = str.match(/"token"[:\s]+"([^"]+)"/);
            if (m) return m[1];
          }
        }
      } catch {}
    }
    return null;
  });

  const token = pageToken || authCookie?.value;
  console.log('[1] 提取到的 token:', token ? token.substring(0, 30) + '...' : '未找到');
  if (token) fs.writeFileSync(path.join(OUT_SCHEMA, 'token.txt'), token);

  // --- 进入应用 ---
  console.log('[2] 进入应用...');
  await page.goto(`https://www.jiandaoyun.com/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 30000 });
  await sleep(3000);
  await page.screenshot({ path: path.join(OUT_SS, '00_app_home.png'), fullPage: false });

  // --- 展开所有菜单分组 ---
  console.log('[3] 展开菜单...');
  let expanded = 0;
  for (let round = 0; round < 10; round++) {
    const arrows = await page.$$('i[class*="arrow"], span[class*="arrow"], div[class*="arrow"], [class*="arrow-right"]');
    if (arrows.length === 0) break;
    for (const arrow of arrows.slice(0, 3)) {
      try {
        await arrow.click({ timeout: 1000 });
        expanded++;
        await sleep(200);
      } catch {}
    }
    await sleep(500);
  }
  console.log(`[3] 展开 ${expanded} 个分组`);
  await sleep(1000);

  // --- 提取所有菜单链接 ---
  console.log('[4] 提取菜单项...');
  const menuData = await page.evaluate(() => {
    const result = [];
    const selectors = [
      'a[href*="/entry/"]', 'a[href*="/report/"]', 'a[href*="/process/"]',
      '[class*="menu"] a[href]', '[class*="nav"] a[href]',
      '[role="menuitem"] a', '[role="treeitem"] a'
    ];
    const seen = new Set();
    for (const sel of selectors) {
      const els = document.querySelectorAll(sel);
      for (const el of els) {
        const href = el.href || el.getAttribute('href') || '';
        const text = el.innerText?.trim() || '';
        if (text && href && !seen.has(href) &&
            (href.includes('/entry/') || href.includes('/report/') || href.includes('/process/'))) {
          seen.add(href);
          result.push({ text, href, type: href.includes('/report/') ? 'report' : href.includes('/process/') ? 'process' : 'entry' });
        }
      }
    }
    return result;
  });
  console.log(`[4] 共找到 ${menuData.length} 个菜单项`);
  if (menuData.length > 0) {
    menuData.forEach((m, i) => console.log(`  ${i+1}. [${m.type}] ${m.text}`));
  }
  fs.writeFileSync(path.join(OUT_SS, 'menu-list.json'), JSON.stringify(menuData, null, 2));

  // --- 截图每个菜单项 ---
  console.log('[5] 截图每个菜单项...');
  await page.screenshot({ path: path.join(OUT_SS, '01_menu_expanded.png') });

  for (let i = 0; i < menuData.length; i++) {
    const item = menuData[i];
    const fname = `${String(i+1).padStart(3,'0')}_${safeName(item.text)}`;
    const ssPath = path.join(OUT_SS, `${fname}.png`);
    console.log(`  [${i+1}/${menuData.length}] ${item.text}`);

    try {
      await page.goto(item.href, { waitUntil: 'networkidle', timeout: 20000 });
      await sleep(2000);
      await page.screenshot({ path: ssPath, fullPage: false });
      console.log(`    ✓`);
    } catch (e) {
      console.log(`    ✗ ${e.message}`);
      try { await page.goto(item.href, { timeout: 10000 }); await sleep(2000); await page.screenshot({ path: ssPath }); } catch {}
    }
    await sleep(500);
  }

  // --- 拉 API schema（仅 entry 类型）---
  if (token && menuData.filter(m => m.type === 'entry').length > 0) {
    console.log('[6] 拉 API schema...');
    // 先获取所有 entry ID
    const entryList = menuData.filter(m => m.type === 'entry');
    for (const entry of entryList) {
      // 从 href 提取 entryId
      const m = entry.href.match(/\/entry\/([a-f0-9]+)/);
      if (!m) continue;
      const entryId = m[1];
      const fname = safeName(entry.text);

      try {
        const schemaRes = await apiReq('GET', `/api/v1/app/${APP_ID}/entry/${entryId}/form`, null, token);
        if (schemaRes.data) {
          fs.writeFileSync(path.join(OUT_SCHEMA, `${fname}.json`), JSON.stringify(schemaRes.data, null, 2));
          console.log(`  ✓ schema: ${entry.text}`);
        }
      } catch (e) {
        console.log(`  ✗ schema: ${entry.text} - ${e.message}`);
      }

      try {
        const dataRes = await apiReq('POST', `/api/v1/app/${APP_ID}/entry/${entryId}/data`, { pageSize: 5, pageNum: 1, fields: [] }, token);
        if (dataRes.data?.entries) {
          fs.writeFileSync(path.join(OUT_DATA, `${fname}.json`), JSON.stringify(dataRes.data.entries, null, 2));
          console.log(`  ✓ data: ${entry.text} (${dataRes.data.entries.length} 条)`);
        }
      } catch (e) {
        console.log(`  ✗ data: ${entry.text} - ${e.message}`);
      }

      await sleep(200);
    }
  }

  console.log('\n=== 全部完成 ===');
  console.log('截图目录:', OUT_SS);
  console.log('Schema目录:', OUT_SCHEMA);

  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
