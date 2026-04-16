/**
 * 批量截图简道云所有菜单页面
 * 策略：登录后直接用已知 entry ID 构造 URL，不依赖 DOM 菜单
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const https = require('https');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
fs.mkdirSync(OUT, { recursive: true });

function pad(n) { return String(n).padStart(3,'0'); }
function safe(s) { return (s||'x').replace(/[/\\:*?"<>|]/g,'_').substring(0,50); }

// 用已有 schema 建 id->name 映射
const files = fs.readdirSync('.workbuddy/jiandaoyun-forms/api-schema/');
const idNameMap = {};
files.forEach(f => {
  try {
    const d = JSON.parse(fs.readFileSync('.workbuddy/jiandaoyun-forms/api-schema/'+f,'utf8'));
    if (d.entryId && d.name) idNameMap[d.entryId] = d.name;
  } catch {}
});
console.log('schema 映射:', Object.keys(idNameMap).length, '个');

// 从 menu-data.json 拿所有 entry ID
const menu = JSON.parse(fs.readFileSync('.workbuddy/jiandaoyun-screenshots/menu-data.json','utf8'));
const allEntries = [];
menu.entryList.forEach(g => {
  if (g.child) g.child.forEach(e => { if (e.id) allEntries.push(e.id); });
});
console.log('menu 总 entry:', allEntries.length);

// 用 API 批量取 entry 名称
function apiGet(path) {
  return new Promise((resolve) => {
    const opts = {
      hostname: 'www.jiandaoyun.com',
      path,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    };
    const req = https.get(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try { resolve(JSON.parse(raw)); }
        catch { resolve({ raw: raw.substring(0,200) }); }
      });
    });
    req.on('error', () => resolve({ error: true }));
    req.setTimeout(15000, () => { req.destroy(); resolve({ error: true }); });
  });
}

async function fetchEntryName(id, token) {
  const opts = {
    hostname: 'www.jiandaoyun.com',
    path: `/_/app/${APP_ID}/entry/${id}`,
    headers: {
      'Accept': 'application/json, text/plain, */*',
      'Referer': `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`,
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  };
  if (token) opts.headers['Cookie'] = `auth_token=${encodeURIComponent(token)}`;
  return new Promise(resolve => {
    const req = https.get(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try {
          const d = JSON.parse(raw);
          const name = d.entry?.title || d.name || idNameMap[id] || id;
          resolve(name);
        } catch { resolve(idNameMap[id] || id); }
      });
    });
    req.on('error', () => resolve(idNameMap[id] || id));
    req.setTimeout(12000, () => { req.destroy(); resolve(idNameMap[id] || id); });
  });
}

async function main() {
  const browser = await chromium.launch({
    headless: false, // 非 headless，确保 SPA 渲染
    executablePath: EDGE,
    args: ['--disable-web-security']
  });
  const context = await browser.newContext({ viewport:{width:1920,height:1000} });
  const page = await context.newPage();

  // 登录
  await page.goto('https://www.jiandaoyun.com/signin', {waitUntil:'networkidle',timeout:30000});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(6000);
  console.log('登录 OK, URL:', page.url());

  // 拿 token
  const cookies = await context.cookies();
  const tokenObj = cookies.find(c => c.name === 'auth_token');
  const token = tokenObj ? tokenObj.value : '';
  console.log('token:', token ? '有' : '无');

  // 批量获取 entry 名称
  const named = [];
  for (let i = 0; i < allEntries.length; i++) {
    const id = allEntries[i];
    const name = idNameMap[id] || await fetchEntryName(id, token);
    named.push({ id, name });
    process.stdout.write(`\r[${i+1}/${allEntries.length}] ${name}`);
    if (i % 20 === 0 && i > 0) await new Promise(r=>setTimeout(r,500)); // 每20个稍作暂停
    if (!idNameMap[id]) await new Promise(r=>setTimeout(r,300)); // 未匹配的多等会
  }
  console.log('\n获取完成');
  fs.writeFileSync(path.join(OUT,'all-entries-named.json'), JSON.stringify(named,null,2));

  // 截图
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {waitUntil:'domcontentloaded',timeout:20000});
  await new Promise(r=>setTimeout(r,8000)); // 等 SPA 初始化

  for (let i = 0; i < named.length; i++) {
    const e = named[i];
    const fname = `${pad(i+1)}_${safe(e.name)}`;
    const url = `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}/entry/${e.id}`;
    console.log(`[${i+1}/${named.length}] ${e.name}`);
    try {
      await page.goto(url, {timeout:20000, waitUntil:'domcontentloaded'});
      // 等表格内容渲染（等待 DOM 有变化）
      await page.waitForFunction(
        () => document.querySelector('.jd-table, .table, [class*="data"], [class*="list"]') !== null ||
              document.readyState === 'complete',
        { timeout: 15000 }
      ).catch(() => {});
      await new Promise(r=>setTimeout(r,3000));
      await page.screenshot({path: path.join(OUT,`${fname}.png`), fullPage: false});
    } catch(e2) {
      try {
        await page.goto(url, {timeout:15000});
        await new Promise(r=>setTimeout(r,5000));
        await page.screenshot({path: path.join(OUT,`${fname}.png`)});
      } catch {}
    }
    await new Promise(r=>setTimeout(r,500));
  }

  const pngCount = fs.readdirSync(OUT).filter(f=>f.endsWith('.png')).length;
  console.log(`\n完成！共 ${pngCount} 张截图`);
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
