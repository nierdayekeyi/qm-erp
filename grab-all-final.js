/**
 * 完整版：登录 → hash路由进应用 → 展开菜单 → 提取全部菜单 → 截图每个页面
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
  const browser = await chromium.launch({ headless: true, executablePath: EDGE, args:['--disable-web-security'] });
  const context = await browser.newContext({ viewport:{width:1920,height:1080} });
  const page = await context.newPage();

  // 登录
  console.log('[1] 登录');
  await page.goto('https://www.jiandaoyun.com/signin', {waitUntil:'networkidle',timeout:30000});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  if (page.url().includes('signin')) { console.log('LOGIN FAILED'); await browser.close(); return; }
  console.log('[1] OK -', page.url());

  // hash 路由进应用
  console.log('[2] 进应用 (hash路由)');
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {waitUntil:'networkidle',timeout:30000});
  await sleep(8000);

  // 截图全貌
  await page.screenshot({path:path.join(OUT,'app-menu.png')});
  console.log('[2] 已截图 app-menu.png');

  // 提取页面文本（调试用）
  const bodyText = await page.evaluate(() => document.body.innerText.substring(0,2000));
  fs.writeFileSync(path.join(OUT,'app-body-text.txt'), bodyText);
  console.log('[2] body文本已保存');
  console.log('内容预览:', bodyText.substring(0,500));

  // 提取所有链接
  const allLinks = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a'))
      .map(a => ({ text: a.innerText.trim(), href: a.href }))
      .filter(x => x.text.length > 0 && x.text.length < 80);
  });
  console.log(`[2] 共 ${allLinks.length} 个链接`);
  fs.writeFileSync(path.join(OUT,'all-links.json'), JSON.stringify(allLinks,null,2));

  // 过滤出内部链接
  const menuItems = allLinks
    .filter(a => (a.href.includes('/entry/') || a.href.includes('/report/') || a.href.includes('/process/')))
    .filter((v,i,s) => s.findIndex(x=>x.href===v.href)===i); // 去重

  console.log(`[2] 过滤后 ${menuItems.length} 个菜单项`);
  menuItems.forEach((m,i) => console.log(`  ${i+1}. ${m.text}`));
  fs.writeFileSync(path.join(OUT,'menu-list.json'), JSON.stringify(menuItems,null,2));

  // 截图每个菜单项
  if (menuItems.length === 0) {
    console.log('[3] 无菜单项，跳过截图');
  } else {
    console.log('[3] 截图每个菜单项...');
    for (let i=0; i<menuItems.length; i++) {
      const m = menuItems[i];
      const fname = `${String(i+1).padStart(3,'0')}_${safe(m.text)}`;
      console.log(`  [${i+1}/${menuItems.length}] ${m.text}`);
      try {
        await page.goto(m.href, {waitUntil:'networkidle',timeout:25000});
        await sleep(3000);
        await page.screenshot({path:path.join(OUT,`${fname}.png`),fullPage:false});
      } catch(e) {
        console.log(`    ✗ ${e.message}`);
        try {
          await page.goto(m.href,{timeout:15000});
          await sleep(3000);
          await page.screenshot({path:path.join(OUT,`${fname}.png`)});
        } catch {}
      }
      await sleep(500);
    }
  }

  console.log('\n=== 完成 ===');
  console.log('截图目录:', OUT);
  console.log('共截图:', fs.readdirSync(OUT).filter(f=>f.endsWith('.png')).length, '张');
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
