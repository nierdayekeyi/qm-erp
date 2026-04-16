const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_DIR = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms';
const SCREENSHOT_DIR = path.join(BASE_DIR, 'screenshots');
if (!fs.existsSync(SCREENSHOT_DIR)) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const APP_ID = '69b9093170ed57cfc8a431cf';
const BASE = 'https://www.jiandaoyun.com';

const forms = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'all-forms.json'), 'utf-8'))
  .filter(f => f.type === 'form');

console.log(`Total forms to scrape: ${forms.length}`);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Login
  console.log('Logging in...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  console.log('Logged in');

  // Navigate to app first to establish session
  await page.goto(`${BASE}/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  console.log('App page loaded');

  let apiResults = {};
  let screenshotOk = 0;
  let apiOk = 0;
  let failed = 0;

  for (let i = 0; i < forms.length; i++) {
    const form = forms[i];
    const safeName = form.name.replace(/[\/\\:*?"<>|]/g, '_');
    
    console.log(`\n[${i+1}/${forms.length}] ${form.group} > ${form.name} (id: ${form.id})`);
    await sleep(3000);

    try {
      // Intercept API responses
      let formSchemaResponse = null;
      
      const apiHandler = async (response) => {
        const url = response.url();
        // Look for form schema API calls
        if (url.includes('/api/') && url.includes('form') && response.status() === 200) {
          try {
            const ct = response.headers()['content-type'] || '';
            if (ct.includes('json')) {
              const body = await response.text();
              if (body.length > 500 && body.length < 500000) {
                // Save any promising API response
                if (!formSchemaResponse || body.length > (formSchemaResponse?.length || 0)) {
                  formSchemaResponse = body;
                }
              }
            }
          } catch(e) {}
        }
      };

      page.on('response', apiHandler);

      const formDesignUrl = `${BASE}/dashboard/app/${APP_ID}/form/${form.id}/edit`;
      await page.goto(formDesignUrl, { waitUntil: 'networkidle', timeout: 45000 });
      await page.waitForTimeout(8000); // Extra wait for form designer

      page.off('response', apiHandler);

      // Check if page loaded correctly
      const pageText = await page.textContent('body');
      
      if (pageText.includes('该页面不知飘去何处')) {
        console.log('  ⚠️ Rate limited, waiting 15s...');
        await sleep(15000);
        page.on('response', apiHandler);
        await page.goto(formDesignUrl, { waitUntil: 'networkidle', timeout: 45000 });
        await page.waitForTimeout(8000);
        page.off('response', apiHandler);
        
        const retryText = await page.textContent('body');
        if (retryText.includes('该页面不知飘去何处')) {
          console.log('  ❌ Still rate limited, skipping');
          failed++;
          // Take screenshot of error page anyway
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${safeName}_ERROR.png`), fullPage: false });
          continue;
        }
      }

      // Check form designer loaded
      const hasDesigner = pageText.includes('字段') || pageText.includes('表单');
      console.log(`  Designer loaded: ${hasDesigner}, Page text length: ${pageText.length}`);
      console.log(`  API response captured: ${formSchemaResponse ? formSchemaResponse.length + ' bytes' : 'none'}`);

      // Take screenshot - full page
      const screenshotPath = path.join(SCREENSHOT_DIR, `${safeName}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      screenshotOk++;
      console.log(`  ✅ Screenshot saved`);

      // Also take a partial screenshot of just the form area
      try {
        const formArea = await page.$('.form-designer, .form-body, [class*="designer"], [class*="form-edit"]');
        if (formArea) {
          await formArea.screenshot({ path: path.join(SCREENSHOT_DIR, `${safeName}_form.png`) });
        }
      } catch(e) {}

      // Save API response if captured
      if (formSchemaResponse) {
        apiResults[form.name] = {
          group: form.group,
          id: form.id,
          apiData: formSchemaResponse.substring(0, 100000)
        };
        apiOk++;
        console.log(`  ✅ API data captured`);
      }

      // Also try to extract field names from DOM
      try {
        const fieldElements = await page.$$eval('[class*="field"], [class*="widget"], [class*="item"]', els => {
          return els.slice(0, 100).map(el => {
            const text = el.textContent?.trim() || '';
            const classList = el.className || '';
            if (text.length > 0 && text.length < 100 && classList.includes('field')) {
              return { text, class: classList.substring(0, 80) };
            }
            return null;
          }).filter(Boolean);
        });
        
        if (fieldElements.length > 0) {
          const domPath = path.join(BASE_DIR, 'dom-fields', `${safeName}.json`);
          fs.mkdirSync(path.dirname(domPath), { recursive: true });
          fs.writeFileSync(domPath, JSON.stringify(fieldElements, null, 2));
          console.log(`  ✅ DOM fields extracted: ${fieldElements.length}`);
        }
      } catch(e) {}

    } catch (e) {
      console.log(`  ❌ ERROR: ${e.message}`);
      failed++;
    }

    // Save progress every 10 forms
    if ((i + 1) % 10 === 0) {
      fs.writeFileSync(path.join(BASE_DIR, 'api-responses.json'), JSON.stringify(apiResults, null, 2));
      console.log('  💾 Progress saved');
    }
  }

  // Final save
  fs.writeFileSync(path.join(BASE_DIR, 'api-responses.json'), JSON.stringify(apiResults, null, 2));
  console.log(`\n=== DONE ===`);
  console.log(`Screenshots: ${screenshotOk}, API captures: ${apiOk}, Failed: ${failed}`);

  await browser.close();
})();
