/**
 * 分两步：
 * 1. Playwright 登录 → 截图 app 全部菜单页
 * 2. 从 app 页面的 DOM 提取菜单链接列表
 * 3. 遍历每个链接截图
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
fs.mkdirSync(OUT, { recursive: true });

function safe(s) { return (s||'x').replace(/[/\\:*?"<>|]/g,'_').substring(0,50); }

async function sleep(ms) { return new Promise(r=>setTimeout(r,ms)); }

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: EDGE });
  const context = await browser.newContext({ viewport:{width:1920,height:1080} });
  const page = await context.newPage();

  // 登录
  console.log('[1] 登录');
  await page.goto('https://www.jiandaoyun.com/signin', {waitUntil:'networkidle',timeout:30000});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button');
  await page.waitForURL('**/dashboard**', {timeout:15000});
  console.log('[1] OK');

  // 进应用，等渲染
  console.log('[2] 进应用');
  await page.goto(`https://www.jiandaoyun.com/app/${APP_ID}`, {waitUntil:'networkidle',timeout:30000});
  await sleep(5000);

  // 截图 app 全貌
  await page.screenshot({path:path.join(OUT,'app-wide.png')});

  // 提取 token（从 cookie）
  const cookies = await context.cookies();
  const authTok = cookies.find(c=>c.name==='auth_token')?.value || '';
  fs.writeFileSync(path.join(OUT,'..','jiandaoyun-api','cookie-token.txt'), authTok);

  // 提取菜单：尝试多种选择器
  const menuItems = await page.evaluate(() => {
    // 深度搜索所有链接
    const allLinks = Array.from(document.querySelectorAll('a[href]'));
    const seen = new Set();
    const result = [];
    for (const a of allLinks) {
      const href = a.href;
      const text = a.innerText?.trim() || '';
      if (!href || !text || seen.has(href)) continue;
      // 简道云内部链接
      if (href.includes('/entry/') || href.includes('/report/') || href.includes('/process/')) {
        seen.add(href);
        const type = href.includes('/report/') ? 'report' : href.includes('/process/') ? 'process' : 'entry';
        result.push({text, href, type});
      }
    }
    return result;
  });

  console.log(`[2] 找到菜单项: ${menuItems.length}`);
  menuItems.forEach((m,i)=>console.log(`  ${i+1}. [${m.type}] ${m.text}`));
  fs.writeFileSync(path.join(OUT,'menu-list.json'), JSON.stringify(menuItems,null,2));

  // 展开所有分组再搜一次
  await page.evaluate(() => {
    // 找所有箭头/折叠图标并点击
    const tryClick = (sel) => {
      try {
        const els = document.querySelectorAll(sel);
        els.forEach(el => { try { el.click(); } catch {} });
      } catch {}
    };
    for (let i=0; i<5; i++) {
      tryClick('i[class*="arrow"]');
      tryClick('span[class*="arrow"]');
      tryClick('div[class*="arrow"]');
      tryClick('svg[class*="arrow"]');
    }
  });
  await sleep(2000);

  // 再搜一次
  const menuItems2 = await page.evaluate(() => {
    const allLinks = Array.from(document.querySelectorAll('a[href]'));
    const seen = new Set();
    const result = [];
    for (const a of allLinks) {
      const href = a.href;
      const text = a.innerText?.trim() || '';
      if (!href || !text || seen.has(href)) continue;
      if (href.includes('/entry/') || href.includes('/report/') || href.includes('/process/')) {
        seen.add(href);
        const type = href.includes('/report/') ? 'report' : href.includes('/process/') ? 'process' : 'entry';
        result.push({text, href, type});
      }
    }
    return result;
  });

  if (menuItems2.length > menuItems.length) {
    console.log(`[2b] 展开后更多: ${menuItems2.length}`);
    menuItems2.forEach((m,i)=>console.log(`  ${i+1}. [${m.type}] ${m.text}`));
    fs.writeFileSync(path.join(OUT,'menu-list.json'), JSON.stringify(menuItems2,null,2));
  }

  // 截图每个菜单项
  console.log('[3] 截图每个菜单项...');
  const items = menuItems2.length > 0 ? menuItems2 : menuItems;
  for (let i=0; i<items.length; i++) {
    const m = items[i];
    const fname = `${String(i+1).padStart(3,'0')}_${safe(m.text)}`;
    console.log(`  [${i+1}/${items.length}] ${m.text} → ${fname}`);
    try {
      await page.goto(m.href, {waitUntil:'networkidle',timeout:20000});
      await sleep(2500);
      await page.screenshot({path:path.join(OUT,`${fname}.png`),fullPage:false});
    } catch(e) {
      console.log(`    ✗ ${e.message}`);
      try { await page.goto(m.href,{timeout:10000}); await sleep(2000); await page.screenshot({path:path.join(OUT,`${fname}.png`)}); } catch {}
    }
    await sleep(500);
  }

  console.log('\n[4] 完成！截图目录:', OUT);
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
