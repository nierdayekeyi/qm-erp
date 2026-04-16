/**
 * 通过 Playwright 登录简道云，提取 cookie，再用 API 拉数据
 */
const { chromium } = require('playwright');
const https = require('https');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots', 'api-data');
fs.mkdirSync(OUT, { recursive: true });
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

async function jdyRequest(method, pathname, body, cookies) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const cookieStr = (cookies || []).map(c => `${c.name}=${c.value}`).join('; ');
    const headers = { 'Content-Type': 'application/json' };
    if (cookieStr) headers['Cookie'] = cookieStr;
    if (data) headers['Content-Length'] = Buffer.byteLength(data);
    const opts = { hostname: 'www.jiandaoyun.com', path: pathname, method, headers };
    const req = https.request(opts, res => {
      let raw = ''; res.on('data', c => raw += c);
      res.on('end', () => { try { resolve(JSON.parse(raw)); } catch { resolve(raw); } });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  console.log('=== Playwright 登录 ===');
  const browser = await chromium.launch({ headless: true, executablePath: EDGE });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 30000 });
  console.log('页面标题:', await page.title());

  // 截图登录页
  await page.screenshot({ path: path.join(OUT, '..', 'login-page.png') });

  // 填手机号
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.waitForTimeout(500);

  // 点登录
  await page.click('button');
  await page.waitForTimeout(8000);

  const url = page.url();
  console.log('登录后URL:', url);

  if (url.includes('signin')) {
    console.log('登录可能失败，截图诊断...');
    await page.screenshot({ path: path.join(OUT, '..', 'login-fail.png') });
    // 检查页面内容
    const bodyText = await page.evaluate(() => document.body.innerText.substring(0, 500));
    console.log('页面内容:', bodyText);
  } else {
    console.log('✓ 登录成功！');
    await page.screenshot({ path: path.join(OUT, '..', 'after-login.png') });
  }

  // 提取 cookies
  const cookies = await context.cookies('https://www.jiandaoyun.com');
  console.log('Cookies:', cookies.map(c => c.name).join(', '));

  // 用 Playwright 的 cookie session 试 API
  if (cookies.length > 0) {
    console.log('\n=== 试 API 请求 ===');
    const entriesRes = await jdyRequest('GET', `/api/v1/app/${APP_ID}/entry`, null, cookies);
    console.log('entries 响应:', JSON.stringify(entriesRes).substring(0, 500));
  }

  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
