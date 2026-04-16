/**
 * 截图所有 dash 页面 - 按昨晚成功的方式：先进 app，再点击侧边栏菜单
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
fs.mkdirSync(OUT, { recursive: true });

const entries = JSON.parse(fs.readFileSync('.workbuddy/jiandaoyun-screenshots/all-entries-named.json','utf8'));
const dashes = entries.filter(e => e.type === 'dash');

function pad(n) { return String(n).padStart(3,'0'); }
function safe(s) { return (s||'x').replace(/[/\\:*?"<>|]/g,'_').substring(0,50); }

async function waitForContent(page) {
  try {
    await page.waitForFunction(() => {
      const body = document.body.innerText;
      return body.length > 100; // 等内容加载
    }, { timeout: 10000 });
  } catch {}
  await new Promise(r => setTimeout(r, 5000));
  try { await page.waitForLoadState('networkidle', { timeout: 15000 }); } catch {}
}

async function main() {
  const browser = await chromium.launch({
    headless: false,
    executablePath: EDGE,
    args: ['--disable-web-security']
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1000 } });
  const page = await context.newPage();

  // 1. 登录
  await page.goto('https://www.jiandaoyun.com/signin', {timeout:30000, waitUntil:'networkidle'});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(6000);
  console.log('登录 OK');

  // 2. 先进入 app 主页，让 SPA 初始化
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {timeout:20000, waitUntil:'networkidle'});
  await new Promise(r => setTimeout(r, 8000));
  console.log('app 首页已加载:', page.url());

  // 3. 展开所有菜单分组
  let expanded = 0;
  for (let round = 0; round < 15; round++) {
    const n = await page.evaluate(() => {
      let clicked = 0;
      // 点击所有折叠箭头
      document.querySelectorAll('[class*="arrow-right"], [class*="fold"], [class*="collapsed"], [class*="close"], svg[class*="arrow"]').forEach(el => {
        try {
          el.click(); clicked++;
        } catch {}
      });
      // 也尝试点击带 > 符号的 span
      document.querySelectorAll('span,div').forEach(el => {
        if (el.innerText.trim() === '>' && el.offsetWidth > 0) {
          try { el.click(); clicked++; } catch {}
        }
      });
      return clicked;
    });
    if (n === 0) break;
    expanded += n;
    await new Promise(r => setTimeout(r, 500));
  }
  console.log(`展开菜单: ${expanded} 个`);

  // 截图 app 全貌（验证菜单都展开了）
  await page.screenshot({path: path.join(OUT, 'app-menu-full.png'), fullPage: false});
  console.log('app-menu-full.png 已保存');

  // 4. 逐个点击菜单项并截图
  for (let i = 0; i < dashes.length; i++) {
    const e = dashes[i];
    const fname = `${pad(i+1)}_${safe(e.name)}`;
    console.log(`[${i+1}/${dashes.length}] 点击: ${e.name}`);

    // 从 DOM 找对应菜单项并点击
    const clicked = await page.evaluate((name) => {
      const links = document.querySelectorAll('a, [class*="menu-item"], [class*="nav-item"], [role="menuitem"]');
      for (const l of links) {
        if (l.innerText.trim() === name) {
          l.click();
          return true;
        }
      }
      // 模糊匹配
      for (const l of links) {
        if (l.innerText.includes(name) || name.includes(l.innerText.trim())) {
          l.click();
          return true;
        }
      }
      return false;
    }, e.name);

    if (!clicked) {
      console.log('  -> DOM 找不到，尝试 URL');
      await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}/entry/${e.id}`, {timeout:15000});
      await waitForContent(page);
    } else {
      await waitForContent(page);
    }

    await page.screenshot({ path: path.join(OUT, `${fname}.png`), fullPage: false });
    const sz = (fs.statSync(path.join(OUT, `${fname}.png`)).size / 1024).toFixed(0);
    console.log(`  -> ${sz}KB`);

    await new Promise(r => setTimeout(r, 1000));
  }

  const pngCount = fs.readdirSync(OUT).filter(f=>f.match(/^\d+_/)&&f.endsWith('.png')).length;
  console.log(`\n完成！共 ${pngCount} 张截图`);
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
