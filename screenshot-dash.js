/**
 * 批量截图所有 dash（统计/报表类）页面
 * 关键：非 headless，等 SPA 渲染完成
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
console.log(`dash 条目: ${dashes.length} 个`);

// 从已有截图检查哪些已有
const existing = new Set(fs.readdirSync(OUT).filter(f=>f.endsWith('.png')).map(f=>f.replace(/^\d+_/,'').replace('.png','')));
const toDo = dashes.filter(e => !existing.has(e.name));
console.log(`待截图: ${toDo.length} 个，已有: ${dashes.length - toDo.length} 个`);

function pad(n) { return String(n).padStart(3,'0'); }
function safe(s) { return (s||'x').replace(/[/\\:*?"<>|]/g,'_').substring(0,50); }

async function waitForJdy(page) {
  // 等待 JDY 的主要内容容器加载
  try {
    await page.waitForSelector('[class*="app-container"], [class*="content-wrap"], .app-content', { timeout: 8000 });
  } catch {}
  // 再多等 JS 渲染
  await new Promise(r => setTimeout(r, 4000));
  // 等待网络空闲（说明数据加载完了）
  try {
    await page.waitForLoadState('networkidle', { timeout: 10000 });
  } catch {}
}

async function main() {
  const browser = await chromium.launch({
    headless: false,
    executablePath: EDGE,
    args: ['--disable-web-security', '--disable-features=IsolateOrigins,site-per-process']
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1000 } });
  const page = await context.newPage();

  // 登录
  await page.goto('https://www.jiandaoyun.com/signin', {waitUntil:'networkidle', timeout:30000});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(6000);
  console.log('登录 OK:', page.url());

  // 先进 app 首页缓存 session
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {waitUntil:'domcontentloaded',timeout:20000});
  await new Promise(r=>setTimeout(r,5000));

  for (let i = 0; i < toDo.length; i++) {
    const e = toDo[i];
    const fname = `${pad(i+1)}_${safe(e.name)}`;
    const url = `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}/entry/${e.id}`;
    console.log(`[${i+1}/${toDo.length}] ${e.name}`);
    try {
      await page.goto(url, {timeout: 20000, waitUntil: 'domcontentloaded'});
      await waitForJdy(page);
      await page.screenshot({ path: path.join(OUT, `${fname}.png`), fullPage: false });
    } catch(e2) {
      console.log(`  重试: ${e2.message}`);
      try {
        await page.goto(url, {timeout: 15000});
        await new Promise(r=>setTimeout(r,8000));
        await page.screenshot({path: path.join(OUT, `${fname}.png`)});
      } catch {}
    }
    await new Promise(r=>setTimeout(r,1000));
  }

  const pngCount = fs.readdirSync(OUT).filter(f=>f.endsWith('.png')).length;
  console.log(`\n完成！共 ${pngCount} 张截图`);
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
