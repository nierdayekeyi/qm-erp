/**
 * 从已保存的 menu API 响应获取所有 entry，逐个截图
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const https = require('https');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
fs.mkdirSync(OUT, { recursive: true });

function safe(s) { return (s||'x').replace(/[/\\:*?"<>|]/g,'_').substring(0,50); }
function pad(n) { return String(n).padStart(3,'0'); }

// 从 menu-data.json 读取所有 entry id
const menuData = JSON.parse(fs.readFileSync(path.join(OUT,'menu-data.json'),'utf8'));
const allEntries = [];
menuData.entryList.forEach(group => {
  if (group.child) {
    group.child.forEach(e => {
      if (e.id) allEntries.push(e.id);
    });
  }
});
console.log('总 entry:', allEntries.length);

// 获取 entry 名称（通过 API）
function fetchEntry(entryId, token) {
  return new Promise(resolve => {
    const opts = {
      hostname: 'www.jiandaoyun.com',
      path: `/_/app/${APP_ID}/entry/${entryId}`,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Referer': `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    };
    if (token) opts.headers['Cookie'] = `auth_token=${encodeURIComponent(token)}`;
    const req = https.get(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try {
          const d = JSON.parse(raw);
          resolve({ id: entryId, data: d });
        } catch { resolve({ id: entryId, raw: raw.substring(0,500) }); }
      });
    });
    req.on('error', () => resolve({ id: entryId, error: true }));
    req.setTimeout(10000, () => { req.destroy(); resolve({ id: entryId, error: true }); });
  });
}

async function main() {
  // 启动浏览器并获取 auth_token
  const browser = await chromium.launch({ headless: true, executablePath: EDGE });
  const context = await browser.newContext({ viewport:{width:1920,height:1080} });
  const page = await context.newPage();

  await page.goto('https://www.jiandaoyun.com/signin', {waitUntil:'networkidle',timeout:30000});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  console.log('登录 OK');

  // 提取 auth_token
  const cookies = await context.cookies();
  const tokenObj = cookies.find(c => c.name === 'auth_token');
  const token = tokenObj ? tokenObj.value : '';
  console.log('token:', token ? token.substring(0,20)+'...' : '无');

  // 批量获取 entry 名称
  const entries = [];
  for (let i=0; i<allEntries.length; i++) {
    const eid = allEntries[i];
    const res = await fetchEntry(eid, token);
    const name = res.data?.entry?.title || res.raw?.substring(0,100) || eid;
    entries.push({ id: eid, name });
    if (i % 10 === 0) console.log(`[${i+1}/${allEntries.length}] ${name}`);
    await new Promise(r=>setTimeout(r,200));
  }

  fs.writeFileSync(path.join(OUT,'entries-names.json'), JSON.stringify(entries,null,2));
  console.log('\n名称获取完成:');
  entries.forEach((e,i) => console.log(`  ${pad(i+1)}. ${e.name} (${e.id})`));

  // 截图每个 entry
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {waitUntil:'networkidle',timeout:20000});
  await new Promise(r=>setTimeout(r,5000));

  for (let i=0; i<entries.length; i++) {
    const e = entries[i];
    const fname = `${pad(i+1)}_${safe(e.name)}`;
    const url = `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}/entry/${e.id}`;
    console.log(`[${i+1}/${entries.length}] 截图: ${e.name}`);
    try {
      await page.goto(url, {waitUntil:'networkidle',timeout:20000});
      await new Promise(r=>setTimeout(r,4000));
      await page.screenshot({path:path.join(OUT,`${fname}.png`),fullPage:false});
    } catch(e2) {
      try {
        await page.goto(url,{timeout:15000});
        await new Promise(r=>setTimeout(r,5000));
        await page.screenshot({path:path.join(OUT,`${fname}.png`)});
      } catch {}
    }
    await new Promise(r=>setTimeout(r,500));
  }

  const pngCount = fs.readdirSync(OUT).filter(f=>f.endsWith('.png')).length;
  console.log(`\n完成！共 ${pngCount} 张截图`);
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
