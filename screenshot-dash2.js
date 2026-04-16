/**
 * 批量截图 dash 页面 - 修复 URL：用 entryId 而不是 id
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const entries = JSON.parse(fs.readFileSync('.workbuddy/jiandaoyun-screenshots/all-entries-named.json','utf8'));
const dashes = entries.filter(e => e.type === 'dash');

function pad(n) { return String(n).padStart(3,'0'); }
function safe(s) { return (s||'x').replace(/[/\\:*?"<>|]/g,'_').substring(0,50); }

async function main() {
  const browser = await chromium.launch({
    headless: false,
    executablePath: EDGE,
    args: ['--disable-web-security']
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1000 } });
  const page = await context.newPage();

  // 手动登录（用户自己操作浏览器）
  await page.goto('https://www.jiandaoyun.com/signin', {timeout:30000});
  console.log('请手动登录...');
  await page.waitForURL('**/dashboard**', {timeout:0}).catch(() => {});
  console.log('URL:', page.url());

  // 截图一个测试页，验证 entryId URL
  const testEntry = dashes[0];
  console.log('测试:', testEntry.name, 'entryId:', testEntry.id);
  const testUrl = `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}/entry/${testEntry.id}`;
  console.log('URL:', testUrl);
  await page.goto(testUrl, {timeout:20000, waitUntil:'networkidle'});
  await new Promise(r=>setTimeout(r,5000));
  await page.screenshot({path: path.join(OUT, `test_${safe(testEntry.name)}.png`), fullPage:false});
  console.log('测试截图完成，查看是否正确再继续');
  console.log('当前页面标题:', await page.title());
  console.log('当前URL:', page.url());

  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
