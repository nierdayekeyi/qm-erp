const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_DIR = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms';
if (!fs.existsSync(BASE_DIR)) fs.mkdirSync(BASE_DIR, { recursive: true });

const APP_ID = '69b9093170ed57cfc8a431cf';
const BASE = 'https://www.jiandaoyun.com';

const forms = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'all-forms.json'), 'utf-8'))
  .filter(f => f.type === 'form');

// Load existing results to skip already-scraped forms
let existingResults = {};
const existingPath = path.join(BASE_DIR, 'all-form-structures.json');
if (fs.existsSync(existingPath)) {
  existingResults = JSON.parse(fs.readFileSync(existingPath, 'utf-8'));
}

console.log(`Total forms: ${forms.length}, Already scraped: ${Object.keys(existingResults).length}`);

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

  let scraped = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < forms.length; i++) {
    const form = forms[i];
    
    // Skip if already successfully scraped
    if (existingResults[form.name] && existingResults[form.name].rawText && 
        !existingResults[form.name].rawText.includes('该页面不知飘去何处')) {
      skipped++;
      continue;
    }

    console.log(`\n[${i+1}/${forms.length}] Scraping: ${form.group} > ${form.name} (waiting 3s...)`);
    await sleep(3000);
    
    try {
      const formDesignUrl = `${BASE}/dashboard/app/${APP_ID}/form/${form.id}/edit`;
      await page.goto(formDesignUrl, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(6000); // Wait for form designer to fully render

      const pageText = await page.textContent('body');
      
      // Check if page loaded correctly
      if (pageText.includes('该页面不知飘去何处')) {
        console.log('  ⚠️ Page redirected (rate limited). Waiting 10s and retrying...');
        await sleep(10000);
        await page.goto(formDesignUrl, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(6000);
        
        const retryText = await page.textContent('body');
        if (retryText.includes('该页面不知飘去何处')) {
          console.log('  ❌ Still redirected. Skipping.');
          existingResults[form.name] = { group: form.group, id: form.id, error: 'Rate limited', rawText: retryText.substring(0, 200) };
          failed++;
          continue;
        }
      }

      // Check if form designer loaded
      if (!pageText.includes('字段回收站')) {
        console.log('  ⚠️ Form designer not loaded. Page text:', pageText.substring(0, 200));
        existingResults[form.name] = { group: form.group, id: form.id, error: 'Designer not loaded', rawText: pageText.substring(0, 500) };
        failed++;
        continue;
      }

      existingResults[form.name] = {
        group: form.group,
        id: form.id,
        rawText: pageText.substring(0, 8000),
      };
      
      scraped++;
      console.log(`  ✅ OK (text length: ${pageText.length})`);
      
      // Save progress every 10 forms
      if (scraped % 10 === 0) {
        fs.writeFileSync(path.join(BASE_DIR, 'all-form-structures.json'), JSON.stringify(existingResults, null, 2));
        console.log('  💾 Progress saved');
      }
      
    } catch (e) {
      console.log(`  ❌ ERROR: ${e.message}`);
      existingResults[form.name] = { group: form.group, id: form.id, error: e.message };
      failed++;
    }
  }

  // Final save
  fs.writeFileSync(path.join(BASE_DIR, 'all-form-structures.json'), JSON.stringify(existingResults, null, 2));
  console.log(`\nDone! Scraped: ${scraped}, Skipped: ${skipped}, Failed: ${failed}`);

  await browser.close();
})();
