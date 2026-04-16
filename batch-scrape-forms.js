const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP_ID = '69b9093170ed57cfc8a431cf';
const FORMS_DIR = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms';
const API_DIR = path.join(FORMS_DIR, 'api-schema');
const PARSED_DIR = path.join(FORMS_DIR, 'parsed');
const SCREENSHOT_DIR = path.join(FORMS_DIR, 'screenshots');
[API_DIR, PARSED_DIR, SCREENSHOT_DIR].forEach(d => fs.mkdirSync(d, { recursive: true }));

const allForms = JSON.parse(fs.readFileSync(path.join(FORMS_DIR, 'all-forms.json'), 'utf-8'))
  .filter(f => f.type === 'form');

const existing = fs.existsSync(PARSED_DIR) ? fs.readdirSync(PARSED_DIR).map(f => f.replace('.json', '')) : [];
const toDo = allForms.filter(f => !existing.includes(f.name));

console.log(`Total: ${allForms.length}, Done: ${existing.length}, Remaining: ${toDo.length}`);
if (toDo.length === 0) { console.log('All done!'); process.exit(0); }

const sleep = ms => new Promise(r => setTimeout(r, ms));

function parseFormSchema(raw) {
  const content = raw.content;
  if (!content?.items) return null;
  const fields = [], subforms = [];
  function extract(items) {
    items.forEach(item => {
      if (!item.widget) return;
      const w = item.widget;
      if (w.type === 'subform' && w.sub_fields) {
        const sf = [];
        w.sub_fields.forEach(s => {
          if (s.widget) sf.push({ label: s.label||'', type: s.widget.type||'', name: s.widget.widgetName||'', visible: s.widget.visible!==false, required: !s.widget.allowBlank });
        });
        subforms.push({ label: item.label||'', name: w.widgetName||'', subFields: sf });
        return;
      }
      fields.push({ label: item.label||'', type: w.type||'', name: w.widget.widgetName||'', visible: w.visible!==false, required: !w.allowBlank, alias: w.alias||'', lineWidth: item.lineWidth||6 });
    });
  }
  extract(content.items);
  return { form: raw.name, formId: raw.entryId, fields: fields.filter(f=>f.visible), hiddenFields: fields.filter(f=>!f.visible), subforms, totalFields: fields.length };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  console.log('Logging in...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);

  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  console.log('Session ready\n');

  let ok = 0, fail = 0;

  for (let i = 0; i < toDo.length; i++) {
    const form = toDo[i];
    const safeName = form.name.replace(/[\/\\:*?"<>|]/g, '_');
    const idx = existing.length + i + 1;
    console.log(`[${idx}/${allForms.length}] ${form.group} > ${form.name}`);

    try {
      let captured = null;
      const handler = async resp => {
        const url = resp.url();
        if (url.includes('/form/') && url.includes(form.id) && resp.status() === 200) {
          try {
            if ((resp.headers()['content-type']||'').includes('json')) {
              const body = await resp.text();
              if (body.length > 500) captured = body;
            }
          } catch(e) {}
        }
      };
      page.on('response', handler);

      await page.goto(
        `https://www.jiandaoyun.com/dashboard/app/${APP_ID}/form/${form.id}/edit`,
        { waitUntil: 'networkidle', timeout: 45000 }
      );
      await page.waitForTimeout(6000);

      const text = await page.textContent('body');
      if (text.includes('该页面不知飘去何处')) {
        console.log('  ⏳ Rate limited, waiting 30s...');
        await sleep(30000);
        await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
        await sleep(5000);
        // Retry
        page.removeAllListeners('response');
        page.on('response', handler);
        await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}/form/${form.id}/edit`, { waitUntil: 'networkidle', timeout: 45000 });
        await page.waitForTimeout(6000);
        const retryText = await page.textContent('body');
        if (retryText.includes('该页面不知飘去何处')) {
          console.log('  ❌ Still limited, skip');
          fail++;
          page.removeAllListeners('response');
          await sleep(15000);
          continue;
        }
      }

      page.removeAllListeners('response');

      // Screenshot always (this is the one request to the page, screenshot costs nothing extra)
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${safeName}.png`), fullPage: true });
      console.log('  📸 Screenshot saved');

      if (captured) {
        fs.writeFileSync(path.join(API_DIR, `${safeName}-schema.json`), captured);
        const parsed = parseFormSchema(JSON.parse(captured));
        if (parsed && parsed.fields.length > 0) {
          fs.writeFileSync(path.join(PARSED_DIR, `${form.name}.json`), JSON.stringify(parsed, null, 2));
          console.log(`  ✅ ${parsed.fields.length} fields, ${parsed.subforms.length} subforms`);
          ok++;
        } else {
          console.log('  ⚠️ Schema got but 0 fields');
          fail++;
        }
      } else {
        console.log('  ⚠️ No API captured (screenshot still saved for manual review)');
        fail++;
      }
    } catch(e) {
      console.log(`  ❌ ${e.message.substring(0, 80)}`);
      fail++;
    }

    await sleep(8000);
  }

  console.log(`\n=== DONE ===`);
  console.log(`OK: ${ok}, Failed: ${fail}`);
  console.log(`Progress: ${existing.length + ok}/${allForms.length}`);
  await browser.close();
})();
