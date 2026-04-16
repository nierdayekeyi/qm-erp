/**
 * 策略：拦截网络请求 → 找到返回菜单/entry列表的API
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
fs.mkdirSync(OUT, { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: EDGE });
  const context = await browser.newContext({ viewport:{width:1920,height:1080} });
  const page = await context.newPage();

  // 拦截所有 jd api 请求
  const apiCalls = [];
  page.on('request', req => {
    const url = req.url();
    if (url.includes('jiandaoyun.com') && (url.includes('/api/') || url.includes('entry') || url.includes('menu') || url.includes('nav'))) {
      apiCalls.push({ url, method: req.method() });
    }
  });
  page.on('response', async res => {
    const url = res.url();
    if (url.includes('jiandaoyun.com') && url.includes('/api/')) {
      try {
        const body = await res.text();
        if (body.length < 50000) {
          apiCalls.push({ url, status: res.status(), bodyPreview: body.substring(0, 200) });
        }
      } catch {}
    }
  });

  // 登录
  await page.goto('https://www.jiandaoyun.com/signin', {waitUntil:'networkidle',timeout:30000});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  console.log('[1] 登录 OK');

  // 进应用
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {waitUntil:'networkidle',timeout:30000});
  await new Promise(r=>setTimeout(r,10000));

  // 截图
  await page.screenshot({path:path.join(OUT,'app-netintercept.png')});

  // 打印所有 API 调用
  console.log('\n=== API 调用 ===');
  const uniqueUrls = [...new Set(apiCalls.map(c=>typeof c==='object'?c.url:c))];
  uniqueUrls.forEach(u => console.log(u));

  fs.writeFileSync(path.join(OUT,'api-calls.json'), JSON.stringify(apiCalls,null,2));

  // 尝试从 Vuex/Pinia store 提取数据
  const storeData = await page.evaluate(() => {
    const result = {};
    // 遍历 window 下的可能对象
    for (const k in window) {
      try {
        const v = window[k];
        if (v && typeof v === 'object' && (k.includes('store') || k.includes('vue') || k.includes('pinia'))) {
          result[k] = Object.keys(v).slice(0, 20);
        }
      } catch {}
    }
    return result;
  });
  console.log('\nStore keys:', JSON.stringify(storeData));

  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
