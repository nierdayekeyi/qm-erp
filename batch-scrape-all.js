const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUTPUT_DIR = path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'api-schema');

(async () => {
  const browser = await chromium.launch({
    headless: false,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // 拦截 menu API 的请求和响应
  let menuRequestHeaders = null;
  let menuRequestBody = null;
  let menuResponseData = null;

  page.on('request', (req) => {
    if (req.url().includes('/_/app/') && req.url().includes('/menu')) {
      menuRequestHeaders = req.headers();
      menuRequestBody = req.postData();
      console.log(`[MENU REQUEST] Method: ${req.method()}`);
      console.log(`[MENU REQUEST] URL: ${req.url()}`);
      console.log(`[MENU REQUEST] Headers: ${JSON.stringify(Object.keys(req.headers()))}`);
      console.log(`[MENU REQUEST] Content-Type: ${req.headers()['content-type']}`);
      console.log(`[MENU REQUEST] CSRF: ${req.headers()['x-csrf-token'] || req.headers()['csrf-token'] || 'N/A'}`);
      console.log(`[MENU REQUEST] Body: ${menuRequestBody?.substring(0, 500)}`);
    }
  });

  page.on('response', async (resp) => {
    if (resp.url().includes('/_/app/') && resp.url().includes('/menu')) {
      console.log(`[MENU RESPONSE] Status: ${resp.status()}`);
      try {
        const body = await resp.text();
        menuResponseData = body;
        console.log(`[MENU RESPONSE] Length: ${body.length}`);
        console.log(`[MENU RESPONSE] Preview: ${body.substring(0, 500)}`);
      } catch(e) {
        console.log(`[MENU RESPONSE] Error: ${e.message}`);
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

  // Navigate to app (triggers menu API call)
  console.log('\nOpening app to trigger menu API...');
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);

  if (menuResponseData) {
    // 解析菜单数据
    try {
      const menuJson = JSON.parse(menuResponseData);
      fs.writeFileSync(
        path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'menu-api-response.json'),
        JSON.stringify(menuJson, null, 2)
      );

      // 提取所有 entry
      const entries = [];
      const extract = (obj, depth = 0) => {
        if (depth > 15 || !obj || typeof obj !== 'object') return;
        if (Array.isArray(obj)) {
          obj.forEach(item => extract(item, depth + 1));
        } else {
          if (obj.entryId || obj._id) {
            entries.push({
              name: obj.name || obj.title || '',
              entryId: obj.entryId || obj._id || '',
              formId: obj.formId || '',
              type: obj.type || '',
            });
          }
          Object.values(obj).forEach(v => {
            if (v && typeof v === 'object') extract(v, depth + 1);
          });
        }
      };
      extract(menuJson);
      
      console.log(`\nExtracted ${entries.length} entries`);
      entries.forEach(e => console.log(`  ${e.name} | entry: ${e.entryId} | form: ${e.formId}`));
      
      fs.writeFileSync(
        path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'all-entries.json'),
        JSON.stringify(entries, null, 2)
      );
    } catch(e) {
      console.log('Parse error:', e.message);
    }
  } else {
    console.log('No menu response captured');
  }

  // 现在用拦截到的headers，通过page.evaluate直接调API获取form schema
  if (menuRequestHeaders) {
    console.log('\n=== Using intercepted headers to call form schema APIs ===');
    
    // 获取已有entries列表
    const entriesPath = path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'all-entries.json');
    if (fs.existsSync(entriesPath)) {
      const entries = JSON.parse(fs.readFileSync(entriesPath, 'utf-8'));
      const existingSchemas = fs.readdirSync(OUTPUT_DIR).map(f => f.replace('-schema.json', ''));
      
      // 批量抓取schema
      const toScrape = entries.filter(e => 
        e.entryId && e.type !== 'dashboard' && e.type !== 'report' &&
        !existingSchemas.includes(e.name)
      );
      
      console.log(`Need to scrape ${toScrape.length} form schemas`);
      
      // 拦截schema响应
      const newSchemas = {};
      page.on('response', async (resp) => {
        try {
          if (resp.request().resourceType() === 'xhr' && resp.status() === 200) {
            const ct = resp.headers()['content-type'] || '';
            if (ct.includes('json')) {
              const body = await resp.text();
              if (body.includes('"items"') && body.includes('"widget"') && body.length > 1000) {
                try {
                  const json = JSON.parse(body);
                  if (json.name && json.content?.items) {
                    newSchemas[json.name] = json;
                    console.log(`  [SCHEMA] ${json.name} (${body.length} bytes)`);
                  }
                } catch(e) {}
              }
            }
          }
        } catch(e) {}
      });
      
      // 文件名安全化：替换 / \ 等特殊字符
      const safeName = (name) => name.replace(/[\/\\:*?"<>|]/g, '_');
      
      // 分批访问每个表单的edit页面
      let saved = 0;
      for (let i = 0; i < toScrape.length; i++) {
        const entry = toScrape[i];
        console.log(`\n[${i+1}/${toScrape.length}] Scraping: ${entry.name}...`);
        try {
          await page.goto(
            `https://www.jiandaoyun.com/dashboard/app/${APP_ID}/form/${entry.entryId}/edit`,
            { waitUntil: 'networkidle', timeout: 30000 }
          );
          await page.waitForTimeout(2000);
          
          // 立即检查是否已抓到
          if (newSchemas[entry.name]) {
            const filePath = path.join(OUTPUT_DIR, `${entry.name}-schema.json`);
            fs.writeFileSync(filePath, JSON.stringify(newSchemas[entry.name], null, 2));
            console.log(`  ✓ Saved: ${entry.name}-schema.json`);
            saved++;
            delete newSchemas[entry.name];
          } else {
            console.log(`  ✗ No schema captured`);
          }
        } catch(e) {
          console.log(`  ✗ Error: ${e.message.substring(0, 100)}`);
        }
      }
      
      // 保存剩余的schema
      for (const [name, schema] of Object.entries(newSchemas)) {
        const filePath = path.join(OUTPUT_DIR, `${name}-schema.json`);
        fs.writeFileSync(filePath, JSON.stringify(schema, null, 2));
        console.log(`  ✓ Saved (late): ${name}-schema.json`);
        saved++;
      }
      
      console.log(`\n=== Done! Saved ${saved} new schemas ===`);
    }
  }

  await browser.close();
  console.log('All done!');
})();
