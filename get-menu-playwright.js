/**
 * Playwright 拦截 menu API 响应并截图每个菜单
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = path.join(__dirname, '.workbuddy', 'jiandaoyun-screenshots');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
fs.mkdirSync(OUT, { recursive: true });

function safe(s) { return (s||'x').replace(/[/\\:*?"<>|]/g,'_').substring(0,50); }

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: EDGE });
  const context = await browser.newContext({ viewport:{width:1920,height:1080} });
  const page = await context.newPage();

  // 拦截 menu API 响应
  let menuResponse = null;
  page.on('response', async res => {
    const url = res.url();
    if (url.includes('/_/app/') && url.includes('/menu')) {
      try {
        const body = await res.text();
        try {
          menuResponse = JSON.parse(body);
        } catch {
          menuResponse = { raw: body.substring(0, 5000) };
        }
        fs.writeFileSync(path.join(OUT,'menu-api-raw.json'), body);
        console.log('menu API 响应已保存，长度:', body.length);
      } catch(e) {
        console.log('menu API 解析失败:', e.message);
      }
    }
    // 也拦截 entry API
    if (url.includes('/_/app/') && url.includes('/entry')) {
      try {
        const body = await res.text();
        fs.appendFileSync(path.join(OUT,'entry-api-calls.txt'), url + '\n');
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

  // 打印 menu 响应
  if (menuResponse) {
    console.log('menu 数据:', JSON.stringify(menuResponse, null, 2).substring(0, 3000));
    fs.writeFileSync(path.join(OUT,'menu-data.json'), JSON.stringify(menuResponse, null, 2));
  } else {
    console.log('menu API 未捕获');
  }

  // 截图 app 全貌
  await page.screenshot({path:path.join(OUT,'app-wide2.png')});

  // 现在用 JavaScript 直接从页面提取菜单（点击展开后）
  // 先展开所有分组
  for (let i = 0; i < 10; i++) {
    const count = await page.evaluate(() => {
      let clicked = 0;
      // 点击所有看起来像展开箭头的元素
      const selectors = [
        '[class*="arrow"]', '[class*="fold"]', '[class*="expand"]',
        '[class*="icon"]', 'span[class*="right"]', 'i[class*="right"]'
      ];
      for (const sel of selectors) {
        const els = document.querySelectorAll(sel);
        for (const el of els) {
          try {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              el.click();
              clicked++;
            }
          } catch {}
        }
      }
      return clicked;
    });
    if (count === 0) break;
    await new Promise(r=>setTimeout(r,500));
    console.log(`展开轮次${i+1}: 点击${count}个`);
  }

  // 从展开后的页面提取所有内部导航链接
  const menuLinks = await page.evaluate(() => {
    const result = [];
    const seen = new Set();
    // 方法1: 直接 href
    document.querySelectorAll('a').forEach(a => {
      const href = a.href;
      if (!href || seen.has(href)) return;
      const text = a.innerText.trim();
      if (text && (href.includes('/entry/') || href.includes('/report/') || href.includes('/process/'))) {
        seen.add(href);
        result.push({ text, href, type: href.includes('/report/') ? 'report' : href.includes('/process/') ? 'process' : 'entry' });
      }
    });
    // 方法2: hash 路由
    if (result.length === 0) {
      const allEls = document.querySelectorAll('*');
      for (const el of allEls) {
        const dh = el.getAttribute ? (el.getAttribute('data-href') || el.getAttribute('data-link') || el.getAttribute('data-url')) : null;
        if (dh) {
          const full = dh.startsWith('/') ? 'https://www.jiandaoyun.com' + dh : dh;
          if ((full.includes('/entry/') || full.includes('/report/') || full.includes('/process/')) && !seen.has(full)) {
            seen.add(full);
            result.push({ text: el.innerText?.trim()||'', href: full, type: full.includes('/report/') ? 'report' : 'entry' });
          }
        }
        // onClick 里的路由
        const onClick = el.getAttribute ? el.getAttribute('onclick') : null;
        if (onClick && (onClick.includes('/entry/') || onClick.includes('/report/'))) {
          const m = onClick.match(/['"]([^'"]*(?:\/entry\/|\/report\/)[^'"]*)['"]/);
          if (m) {
            const full = 'https://www.jiandaoyun.com' + m[1];
            if (!seen.has(full)) {
              seen.add(full);
              result.push({ text: el.innerText?.trim()||'', href: full, type: 'entry' });
            }
          }
        }
      }
    }
    return result;
  });

  console.log(`\n菜单项: ${menuLinks.length}`);
  menuLinks.forEach((m,i) => console.log(`  ${i+1}. [${m.type}] ${m.text}`));
  fs.writeFileSync(path.join(OUT,'menu-links-dom.json'), JSON.stringify(menuLinks,null,2));

  // 截图每个菜单
  for (let i=0; i<menuLinks.length; i++) {
    const m = menuLinks[i];
    const fname = `${String(i+1).padStart(3,'0')}_${safe(m.text)}`;
    console.log(`[${i+1}/${menuLinks.length}] ${m.text}`);
    try {
      await page.goto(m.href, {waitUntil:'networkidle',timeout:20000});
      await new Promise(r=>setTimeout(r,3000));
      await page.screenshot({path:path.join(OUT,`${fname}.png`),fullPage:false});
    } catch(e) {
      try {
        await page.goto(m.href,{timeout:12000});
        await new Promise(r=>setTimeout(r,3000));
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
