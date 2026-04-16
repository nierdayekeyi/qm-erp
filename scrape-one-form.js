const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ 
    headless: true, 
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' 
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Login
  console.log('1. Opening login page...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  
  console.log('2. Filling credentials...');
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  
  console.log('3. Clicking login...');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  
  const title = await page.title();
  const url = page.url();
  console.log(`4. After login - Title: ${title}, URL: ${url}`);

  if (url.includes('signin')) {
    console.log('Login failed! Still on signin page');
    await page.screenshot({ path: 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\login-fail.png' });
  } else {
    console.log('Login successful!');
  }

  // Navigate to app
  const APP_ID = '69b9093170ed57cfc8a431cf';
  console.log('5. Navigating to app...');
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  console.log(`6. App page - URL: ${page.url()}`);

  // Open the first form: 销售订单 (id: 5af3c821119e46519245094b)
  const formId = '5af3c821119e46519245094b';
  const formName = '销售订单';
  console.log(`7. Opening form design: ${formName}...`);
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}/form/${formId}/edit`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(8000);
  
  const formUrl = page.url();
  console.log(`8. Form page - URL: ${formUrl}`);

  // Screenshot
  const screenshotPath = `C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\screenshots\\${formName}.png`;
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`9. Screenshot saved: ${screenshotPath}`);

  // Also try to get form structure via API
  // jiandaoyun typically loads form schema via API
  const apiResponses = [];
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('/form/') && url.includes(formId) && response.status() === 200) {
      try {
        const ct = response.headers()['content-type'] || '';
        if (ct.includes('json')) {
          const body = await response.text();
          if (body.length > 200) {
            apiResponses.push({ url, length: body.length });
            console.log(`  API response: ${url.substring(0, 100)} (${body.length} bytes)`);
          }
        }
      } catch(e) {}
    }
  });

  // Reload to capture API calls
  console.log('10. Reloading to capture API...');
  await page.reload({ waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);

  console.log(`API responses captured: ${apiResponses.length}`);

  // Extract visible field labels from the page
  console.log('11. Extracting field labels...');
  const fieldLabels = await page.evaluate(() => {
    const labels = [];
    // Try various selectors for form designer fields
    const elements = document.querySelectorAll('[class*="field-label"], [class*="field-name"], [class*="widget-label"], [class*="comp-label"], .field-item .label, .form-field .name');
    elements.forEach(el => {
      const text = el.textContent?.trim();
      if (text && text.length > 0 && text.length < 50) {
        labels.push(text);
      }
    });
    return labels;
  });
  console.log(`Field labels found: ${fieldLabels.length}`);
  console.log(fieldLabels.join(', '));

  // Save results
  const fs = require('fs');
  const result = {
    form: formName,
    formId: formId,
    url: formUrl,
    fieldLabels: fieldLabels,
    apiResponses: apiResponses,
    timestamp: new Date().toISOString()
  };
  fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\销售-order-result.json', JSON.stringify(result, null, 2));
  
  console.log('\nDone!');
  await browser.close();
})();
