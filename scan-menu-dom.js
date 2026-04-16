const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUTPUT_DIR = path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'api-schema');

(async () => {
  const browser = await chromium.launch({
    headless: false, // 非headless，SPA渲染更可靠
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // 拦截 XHR/Fetch 
  const xhrLog = [];
  page.on('request', (req) => {
    const url = req.url();
    // 过滤掉静态资源和第三方
    if (req.resourceType() === 'xhr' || req.resourceType() === 'fetch') {
      xhrLog.push({ type: req.resourceType(), method: req.method(), url: url.substring(0, 200) });
    }
  });

  // 拦截 form schema 响应
  const schemas = {};
  page.on('response', async (resp) => {
    const url = resp.url();
    try {
      if ((resp.request().resourceType() === 'xhr' || resp.request().resourceType() === 'fetch') && resp.status() === 200) {
        const ct = resp.headers()['content-type'] || '';
        if (ct.includes('json')) {
          const body = await resp.text();
          if (body.length > 500 && body.includes('"items"') && body.includes('"widget"')) {
            try {
              const json = JSON.parse(body);
              if (json.name && json.content && json.content.items) {
                schemas[json.name] = json;
                console.log(`  [SCHEMA] ${json.name}`);
              }
            } catch(e) {}
          }
        }
      }
    } catch(e) {}
  });

  // Login
  console.log('Logging in...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);

  if (page.url().includes('signin')) {
    console.log('Login failed!');
    await browser.close();
    process.exit(1);
  }
  console.log('Login OK');

  // 导航到app
  console.log('Opening app...');
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);
  
  console.log(`\nXHR/Fetch calls: ${xhrLog.length}`);
  xhrLog.forEach((x, i) => console.log(`  ${i+1}. [${x.method}] ${x.url}`));

  // 等SPA渲染完成后，从DOM提取菜单
  console.log('\nExtracting menu from DOM...');
  await page.waitForTimeout(3000);
  
  const menuData = await page.evaluate(() => {
    const result = { groups: [], allItems: [], html: '' };
    
    // 方法1: 查找所有菜单项
    const allElements = document.querySelectorAll('[class*="menu"], [class*="nav"], [class*="entry"], [class*="tree"]');
    const menuTexts = new Set();
    
    allElements.forEach(el => {
      const text = el.textContent?.trim();
      if (text && text.length > 1 && text.length < 100) {
        // 尝试从onclick或data属性获取链接
        const onclick = el.getAttribute('onclick') || '';
        const dataId = el.getAttribute('data-id') || el.getAttribute('data-entry') || el.getAttribute('data-key') || '';
        const href = el.getAttribute('href') || '';
        if (dataId || href.includes('entry') || href.includes('form')) {
          menuTexts.add(JSON.stringify({ text, dataId, href: href.substring(0, 200) }));
        }
      }
    });
    
    result.html = document.querySelector('body')?.innerHTML?.substring(0, 50000) || '';

    // 方法2: 查找React/Vue内部状态
    const reactRoot = document.querySelector('#root, #app, [data-reactroot], #__next');
    if (reactRoot) {
      result.reactRootFound = true;
    }
    
    // 方法3: 查找所有带data-*属性的元素
    const dataElements = document.querySelectorAll('[data-entry-id], [data-entryid], [data-id], [data-form-id], [data-key], [data-node-id]');
    dataElements.forEach(el => {
      const text = el.textContent?.trim()?.substring(0, 50);
      const attrs = {};
      for (const attr of el.attributes) {
        if (attr.name.startsWith('data-')) {
          attrs[attr.name] = attr.value?.substring(0, 100);
        }
      }
      result.allItems.push({ text, ...attrs });
    });

    // 方法4: 查找所有链接
    const links = document.querySelectorAll('a[href*="entry"], a[href*="form"], a[href*="tab"]');
    links.forEach(a => {
      result.allItems.push({
        type: 'link',
        text: a.textContent?.trim()?.substring(0, 50),
        href: a.getAttribute('href')?.substring(0, 200)
      });
    });

    return result;
  });

  console.log(`\nDOM items found: ${menuData.allItems.length}`);
  menuData.allItems.slice(0, 30).forEach(item => console.log(`  ${JSON.stringify(item)}`));

  // 保存DOM数据用于分析
  fs.writeFileSync(
    path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'dom-analysis.json'),
    JSON.stringify(menuData, null, 2)
  );

  // 截图看看实际页面
  await page.screenshot({ path: path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'app-page.png'), fullPage: false });
  console.log('\nScreenshot saved');

  await browser.close();
  console.log('Done!');
})();
