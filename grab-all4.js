/**
 * 展开所有菜单分组 → 点击获取链接href → 截图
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
  await page.goto('https://www.jiandaoyun.com/signin', {waitUntil:'networkidle',timeout:30000});
  await page.fill('input[placeholder="手机号/邮箱"]','15558918886');
  await page.fill('input[placeholder="密码"]','liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  console.log('[1] 登录 OK');

  // hash路由进应用
  await page.goto(`https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`, {waitUntil:'networkidle',timeout:30000});
  await sleep(8000);

  // 策略：不断点击所有可点击的箭头/展开图标，同时收集链接
  const menuItems = [];
  const seenHrefs = new Set();

  for (let round = 0; round < 15; round++) {
    // 点击所有箭头
    const arrows = await page.$$('[class*="arrow"], [class*="fold"], [class*="expand"], [class*="icon"]');
    let clicked = 0;
    for (const el of arrows.slice(0, 10)) {
      try {
        await el.click({ timeout: 500 });
        clicked++;
      } catch {}
    }

    // 同时收集所有内部链接
    const links = await page.evaluate(() => {
      const result = [];
      const allEls = document.querySelectorAll('*');
      for (const el of allEls) {
        // 直接 href
        const href = el.href;
        if (href && (href.includes('/entry/') || href.includes('/report/') || href.includes('/process/'))) {
          result.push({ text: el.innerText?.trim()||'', href });
        }
        // data-href
        const dh = el.getAttribute('data-href');
        if (dh && (dh.includes('/entry/') || dh.includes('/report/') || dh.includes('/process/'))) {
          result.push({ text: el.innerText?.trim()||'', href: dh });
        }
        // onClick / data-url
        const du = el.getAttribute('data-url') || el.getAttribute('data-link');
        if (du && (du.includes('/entry/') || du.includes('/report/'))) {
          result.push({ text: el.innerText?.trim()||'', href: 'https://www.jiandaoyun.com'+du });
        }
      }
      return result;
    });

    let newCount = 0;
    for (const l of links) {
      if (!seenHrefs.has(l.href)) {
        seenHrefs.add(l.href);
        menuItems.push(l);
        newCount++;
      }
    }

    if (clicked === 0 && newCount === 0) break;
    await sleep(800);
    console.log(`  轮次${round+1}: 点击${clicked}个箭头, 新增${newCount}个菜单项 (累计${menuItems.length})`);
  }

  console.log(`\n共找到 ${menuItems.length} 个菜单项`);
  menuItems.forEach((m,i) => console.log(`  ${i+1}. ${m.text}`));
  fs.writeFileSync(path.join(OUT,'menu-list.json'), JSON.stringify(menuItems,null,2));

  // 截图 app 菜单（展开后）
  await page.screenshot({path:path.join(OUT,'app-menu-expanded.png'),fullPage:true});

  // 截图每个菜单项
  console.log('\n截图每个菜单项...');
  for (let i=0; i<menuItems.length; i++) {
    const m = menuItems[i];
    const fname = `${String(i+1).padStart(3,'0')}_${safe(m.text)}`;
    console.log(`  [${i+1}/${menuItems.length}] ${m.text}`);
    try {
      await page.goto(m.href, {waitUntil:'networkidle',timeout:25000});
      await sleep(3000);
      await page.screenshot({path:path.join(OUT,`${fname}.png`),fullPage:false});
    } catch(e) {
      try {
        await page.goto(m.href,{timeout:15000});
        await sleep(3000);
        await page.screenshot({path:path.join(OUT,`${fname}.png`)});
      } catch {}
    }
    await sleep(500);
  }

  const pngCount = fs.readdirSync(OUT).filter(f=>f.endsWith('.png')).length;
  console.log(`\n完成！共 ${pngCount} 张截图`);
  await browser.close();
}

main().catch(e => console.error('FATAL:', e.message));
