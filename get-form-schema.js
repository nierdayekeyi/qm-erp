const { chromium } = require('playwright');
const fs = require('fs');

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
  console.log('Logged in');

  const APP_ID = '69b9093170ed57cfc8a431cf';
  const formId = '5af3c821119e46519245094b';
  const formName = '销售订单';

  // Capture form schema API
  let formSchema = null;
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('/form/') && url.includes(formId) && url.includes('edit') && response.status() === 200) {
      try {
        const ct = response.headers()['content-type'] || '';
        if (ct.includes('json')) {
          const body = await response.text();
          if (body.length > 1000) {
            formSchema = body;
            console.log(`Captured API: ${url} (${body.length} bytes)`);
          }
        }
      } catch(e) {}
    }
  });

  console.log('Loading form design page...');
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}/form/${formId}/edit`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(8000);

  if (formSchema) {
    const outPath = `C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\${formName}-schema.json`;
    fs.mkdirSync(require('path').dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, formSchema, 'utf-8');
    console.log(`Schema saved: ${outPath} (${formSchema.length} bytes)`);
    
    // Parse and summarize
    try {
      const data = JSON.parse(formSchema);
      const schema = data.data || data.result || data.schema || data;
      
      // Try to find widget list
      const widgets = schema.widgets || schema.fields || schema.schema?.widgets || [];
      console.log(`\nWidget count: ${widgets.length}`);
      
      if (widgets.length > 0) {
        const summary = widgets.map((w, i) => ({
          index: i,
          name: w.name || w.key || w.field_name || w.title || '',
          type: w.type || w.widget_type || w.field_type || '',
          required: w.required ?? w.is_required ?? null,
          label: w.label || w.title || ''
        }));
        console.log('\nFields:');
        summary.forEach(f => {
          const req = f.required ? '*' : ' ';
          console.log(`  ${req} ${f.name || f.label} [${f.type}]`);
        });
        
        fs.writeFileSync(`C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\${formName}-summary.json`, JSON.stringify(summary, null, 2));
      } else {
        // No widgets found at top level, try nested paths
        console.log('Schema top-level keys:', Object.keys(schema).slice(0, 20));
        if (schema.schema) {
          console.log('schema.sub keys:', Object.keys(schema.schema).slice(0, 20));
          if (schema.schema.widgets) {
            console.log('schema.widgets count:', schema.schema.widgets.length);
          }
        }
      }
    } catch(e) {
      console.log('Parse error:', e.message);
      console.log('Raw preview:', formSchema.substring(0, 2000));
    }
  } else {
    console.log('No API schema captured. Trying alternative approach...');
  }

  await browser.close();
})();
