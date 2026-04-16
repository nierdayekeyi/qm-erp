/**
 * 截图所有 dash 页面 - 加长等待 + 等右侧内容出现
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

// 检查是否已有高质量截图（>50KB 排除）
const good = new Set(fs.readdirSync(OUT)
  .filter(f=>f.endsWith('.png') && (f.startsWith('0')||f.startsWith('1')))
  .map(f=>f.replace(/^\d+_/,'').replace('.png','')));
const toDo = dashes.filter(e => !good.has(e.name));
console.log(`待截图: ${toDo.length} 个（已有高质量: ${dashes.length - toDo.length}）`);

async function waitForContent(page) {
  // 等右侧内容区出现（JDY 报表容器）
  try {
    await page.waitForSelector(
      '[class*="report"], [class*="dashboard"], [class*="chart"], [class*="data-view"], [class*="table-wrap"], [class*="grid-content"]',
      { timeout: 12000 }
    );
  } catch {
    // 等主内容区加载
    try {
      await page.waitForFunction(() => {
        const el = document.querySelector('[class*="main"], [class*="content"], #app-root, [class*="app-body"]');
        return el && el.innerText.length > 50;
      }, { timeout: 10000 });
    } catch {}
  }
  // 再等网络空闲（图表/数据加载完）
  await new Promise(r => setTimeout(r, 5000));
  try { await page.waitForLoadState('networkidle', { timeout: 15000 }); } catch {}
  // 额外等 JS 渲染
  await new Promise(r => setTimeout(r, 3000));
}

async function main() {
  const browser = await chromium.launch({
    headless: false,
    executablePath: EDGE,
    args: ['--disable-web-security']
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1000 } });
  const page = await context.newPage();

  // 登录
  await page.goto('https://www.jiandaoyun.com/signin', {timeout:30000, waitUntil:'networkidle'});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(6000);
  console.log('登录 OK');

  // 先进入 app 主页建立上下文
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {timeout:20000, waitUntil:'domcontentloaded'});
  await new Promise(r => setTimeout(r, 6000));

  for (let i = 0; i < toDo.length; i++) {
    const e = toDo[i];
    const fname = `${pad(i+1)}_${safe(e.name)}`;
    const url = `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}/entry/${e.id}`;
    console.log(`[${i+1}/${toDo.length}] ${e.name}`);
    try {
      await page.goto(url, {timeout: 20000, waitUntil: 'domcontentloaded'});
      await waitForContent(page);
      await page.screenshot({ path: path.join(OUT, `${fname}.png`), fullPage: false });
      const sz = (fs.statSync(path.join(OUT, `${fname}.png`)).size / 1024).toFixed(0);
      console.log(`  -> ${sz}KB`);
    } catch(e2) {
      console.log(`  重试: ${e2.message}`);
      try {
        await page.goto(url, {timeout: 15000});
        await new Promise(r=>setTimeout(r,15000));
        await page.screenshot({path: path.join(OUT, `${fname}.png`)});
      } catch {}
    }
    await new Promise(r=>setTimeout(r,500));
  }

  const pngCount = fs.readdirSync(OUT).filter(f=>f.match(/^\d+_/)&&f.endsWith('.png')).length;
  console.log(`\n完成！共 ${pngCount} 张 dash 截图`);
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
