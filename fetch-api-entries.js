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

  // 获取cookies，用fetch直接调API
  const cookies = await context.cookies();
  const cookieStr = cookies.map(c => `${c.name}=${c.value}`).join('; ');
  console.log(`Got ${cookies.length} cookies`);

  // 方法1：直接用简道云 API 获取app的所有entry
  // GET /api/form/entries?appId=xxx
  console.log('\nFetching app entries via API...');
  
  const apiUrl = `https://www.jiandaoyun.com/api/app/${APP_ID}/entries`;
  const response = await page.evaluate(async (url) => {
    const res = await fetch(url);
    return { status: res.status, body: await res.text() };
  }, apiUrl);
  
  console.log(`API status: ${response.status}`);
  console.log(`Response length: ${response.body.length}`);
  
  if (response.status === 200) {
    try {
      const data = JSON.parse(response.body);
      fs.writeFileSync(
        path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'api-entries.json'),
        JSON.stringify(data, null, 2)
      );
      console.log('Entries saved to api-entries.json');
      console.log(JSON.stringify(data).substring(0, 2000));
    } catch(e) {
      console.log('Parse error:', e.message);
      console.log('Raw response:', response.body.substring(0, 1000));
    }
  } else {
    console.log('API failed. Trying alternative endpoints...');
    
    // 尝试拦截浏览器加载app时的API
    const apiData = [];
    page.on('response', async (resp) => {
      const url = resp.url();
      if (url.includes('/api/') && (url.includes('entry') || url.includes('form') || url.includes('menu'))) {
        try {
          const ct = resp.headers()['content-type'] || '';
          if (ct.includes('json')) {
            const body = await resp.text();
            if (body.length > 50) {
              apiData.push({ url, body: body.substring(0, 5000) });
              console.log(`[API] ${url.substring(0, 100)} (${body.length})`);
            }
          }
        } catch(e) {}
      }
    });
    
    await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(5000);
    
    // 保存所有拦截到的API数据
    fs.writeFileSync(
      path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'intercepted-api.json'),
      JSON.stringify(apiData, null, 2)
    );
    console.log(`Intercepted ${apiData.length} API calls`);
  }

  // 方法2：尝试获取form列表（从已知的form schema中的parent字段获取）
  console.log('\nTrying to get form list...');
  
  // 简道云有 /api/app/:appId/forms 这样的API
  const formsUrl = `https://www.jiandaoyun.com/api/app/${APP_ID}/forms`;
  const formsResp = await page.evaluate(async (url) => {
    try {
      const res = await fetch(url);
      return { status: res.status, body: await res.text() };
    } catch(e) {
      return { status: 0, error: e.message };
    }
  }, formsUrl);
  
  console.log(`Forms API: ${formsResp.status}`);
  if (formsResp.status === 200) {
    console.log(formsResp.body.substring(0, 2000));
  }

  // 方法3：尝试直接用 entry API 获取表单schema
  // 已知的 entryId 列表（从已抓schema提取）
  console.log('\nTrying direct form schema API...');
  
  const knownForms = {
    '5af3c821119e46519245094b': '销售订单',
    '5d609d68e2157f5e975d9892': '服装销售_价格记忆',
    '5a7dd630759ffb570ce1114b': '发货账本',
    '5d21a3746f0b2d591e441bc1': '车间报废账本',
  };
  
  // 尝试 /api/form/:formId
  for (const [formId, name] of Object.entries(knownForms).slice(0, 1)) {
    const schemaUrl = `https://www.jiandaoyun.com/api/form/${formId}`;
    const schemaResp = await page.evaluate(async (url) => {
      try {
        const res = await fetch(url);
        return { status: res.status, body: await res.text() };
      } catch(e) {
        return { status: 0, error: e.message };
      }
    }, schemaUrl);
    console.log(`${name} schema API (${schemaUrl}): ${schemaResp.status}`);
    if (schemaResp.status === 200) {
      console.log(schemaResp.body.substring(0, 500));
    }
  }

  await browser.close();
  console.log('\nDone!');
})();
