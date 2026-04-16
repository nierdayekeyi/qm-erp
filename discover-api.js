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

  // 拦截所有 API 调用
  const apiCalls = [];
  page.on('request', (req) => {
    const url = req.url();
    if (url.includes('/api/') || url.includes('/gateway/') || url.includes('/form/')) {
      if (!url.includes('.js') && !url.includes('.css') && !url.includes('.png')) {
        apiCalls.push({ method: req.method(), url, type: req.resourceType() });
      }
    }
  });

  const apiResponses = [];
  page.on('response', async (resp) => {
    const url = resp.url();
    if (url.includes('/api/') || url.includes('/gateway/')) {
      if (!url.includes('.js') && !url.includes('.css') && !url.includes('.png')) {
        try {
          const ct = resp.headers()['content-type'] || '';
          if (ct.includes('json')) {
            const body = await resp.text();
            apiResponses.push({ url, status: resp.status(), length: body.length, body: body.substring(0, 2000) });
          }
        } catch(e) {}
      }
    }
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

  // 清空之前收集的
  apiCalls.length = 0;
  apiResponses.length = 0;

  // 导航到app首页，触发加载菜单的API
  console.log('\nOpening app page to capture menu API...');
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(8000);

  console.log(`\nCaptured ${apiCalls.length} API requests, ${apiResponses.length} JSON responses`);
  
  // 打印所有API调用
  console.log('\n=== API Requests ===');
  apiCalls.forEach((call, i) => {
    console.log(`${i+1}. [${call.method}] ${call.url.substring(0, 150)}`);
  });

  // 打印JSON响应（可能包含菜单/表单列表）
  console.log('\n=== JSON Responses (potential menu/form data) ===');
  apiResponses.forEach((resp, i) => {
    if (resp.length > 200 && resp.length < 500000) {
      console.log(`\n--- Response ${i+1}: ${resp.url.substring(0, 100)} (${resp.length} bytes) ---`);
      console.log(resp.body.substring(0, 3000));
    }
  });

  // 保存完整数据
  fs.writeFileSync(
    path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'api-discovery.json'),
    JSON.stringify({ requests: apiCalls, responses: apiResponses.map(r => ({ url: r.url, status: r.status, length: r.length, body: r.body })) }, null, 2)
  );
  console.log('\nSaved to api-discovery.json');

  // 尝试找到包含entry列表的响应
  const entryResponse = apiResponses.find(r => r.body.includes('entryId') && r.body.includes('name'));
  if (entryResponse) {
    console.log('\n=== Found entry list! ===');
    console.log(entryResponse.body.substring(0, 5000));
    
    // 解析entry列表
    try {
      const data = JSON.parse(entryResponse.body);
      const entries = [];
      const extractEntries = (obj, depth = 0) => {
        if (depth > 10) return;
        if (Array.isArray(obj)) {
          obj.forEach(item => extractEntries(item, depth + 1));
        } else if (obj && typeof obj === 'object') {
          if (obj.entryId || obj._id) {
            entries.push({
              name: obj.name || obj.title || '',
              entryId: obj.entryId || obj._id,
              formId: obj.formId || obj.form || '',
              type: obj.type || ''
            });
          }
          Object.values(obj).forEach(v => extractEntries(v, depth + 1));
        }
      };
      extractEntries(data);
      console.log(`\nExtracted ${entries.length} entries:`);
      entries.forEach(e => console.log(`  ${e.name} -> entryId: ${e.entryId}, formId: ${e.formId}`));
      
      fs.writeFileSync(
        path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'all-entries.json'),
        JSON.stringify(entries, null, 2)
      );
    } catch(e) {
      console.log('Parse error:', e.message);
    }
  }

  await browser.close();
  console.log('\nDone!');
})();
