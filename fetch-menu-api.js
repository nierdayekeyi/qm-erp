const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUTPUT_DIR = path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'api-schema');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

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

  // 直接调 menu API
  console.log('\nCalling menu API...');
  const menuData = await page.evaluate(async (appId) => {
    const resp = await fetch(`https://www.jiandaoyun.com/_/app/${appId}/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    return { status: resp.status, body: await resp.text() };
  }, APP_ID);

  console.log(`Menu API status: ${menuData.status}, length: ${menuData.body.length}`);
  
  if (menuData.status === 200) {
    const menuJson = JSON.parse(menuData.body);
    fs.writeFileSync(
      path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'menu-api-response.json'),
      JSON.stringify(menuJson, null, 2)
    );
    
    // 提取所有 entry 信息
    const entries = [];
    const extract = (obj, depth = 0) => {
      if (depth > 15 || !obj || typeof obj !== 'object') return;
      if (Array.isArray(obj)) {
        obj.forEach(item => extract(item, depth + 1));
      } else {
        // 查找 entryId, _id, name, formId 等字段
        if (obj.entryId || obj._id) {
          entries.push({
            name: obj.name || obj.title || obj.label || '',
            entryId: obj.entryId || obj._id || '',
            formId: obj.formId || obj.form || '',
            type: obj.type || obj.widgetType || obj.entryType || '',
            parentId: obj.parentId || obj.parent || '',
          });
        }
        Object.values(obj).forEach(v => {
          if (v && typeof v === 'object') extract(v, depth + 1);
        });
      }
    };
    extract(menuJson);
    
    console.log(`\nExtracted ${entries.length} entries`);
    entries.forEach(e => console.log(`  ${e.name} | entry: ${e.entryId} | form: ${e.formId} | type: ${e.type}`));
    
    fs.writeFileSync(
      path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'all-entries.json'),
      JSON.stringify(entries, null, 2)
    );
    console.log('\nSaved all-entries.json');
    
    // 过滤出表单类型的entry（排除报表/仪表板等）
    const formEntries = entries.filter(e => !e.type || e.type === 'form' || e.type === 'entry');
    console.log(`\nForm entries: ${formEntries.length}`);
  } else {
    console.log('Menu API failed');
    console.log(menuData.body.substring(0, 1000));
  }

  await browser.close();
  console.log('\nDone!');
})();
