// 单个表单抓取工具 - 用法: node scrape-one.js "表单名" 或 node scrape-one.js "表单ID"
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

const target = process.argv[2];
if (!target) { console.log('用法: node scrape-one.js "表单名" 或 "表单ID"'); process.exit(1); }

const form = allForms.find(f => f.name === target || f.id === target);
if (!form) { console.log(`找不到表单: ${target}`); console.log('可用:'); allForms.forEach(f => console.log(`  ${f.name} (${f.id})`)); process.exit(1); }

console.log(`抓取: ${form.group} > ${form.name} (${form.id})`);

function parseFormSchema(raw) {
  const content = raw.content;
  if (!content?.items) return null;
  const fields = [], subforms = [];
  function extract(items) {
    items.forEach(item => {
      if (!item.widget) return;
      const w = item.widget;
      if (w.type === 'subform' && w.items) {
        const sf = [];
        w.items.forEach(s => {
          if (s.widget) sf.push({ label: s.label||'', type: s.widget.type||'', name: s.widget.widgetName||'', visible: s.widget.visible!==false, required: !s.widget.allowBlank, alias: s.widget.alias||'', description: s.description||'' });
        });
        subforms.push({ label: item.label||'', name: w.widgetName||'', subFields: sf });
        return;
      }
      fields.push({ label: item.label||'', type: w.type||'', name: w.widgetName||'', visible: w.visible!==false, required: !w.allowBlank, alias: w.alias||'', description: item.description||'', lineWidth: item.lineWidth||6 });
    });
  }
  extract(content.items);
  return { form: raw.name, formId: raw.entryId, fields: fields.filter(f=>f.visible), hiddenFields: fields.filter(f=>!f.visible), subforms, totalFields: fields.length };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  console.log('登录...');
  await page.goto('https://www.jiandaoyun.com/signin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[placeholder="手机号/邮箱"]', '15558918886');
  await page.fill('input[placeholder="密码"]', 'liwr1045');
  await page.click('button.login-btn');
  await page.waitForTimeout(5000);
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  console.log('已登录');

  let captured = null;
  page.on('response', async resp => {
    const url = resp.url();
    if (url.includes('/form/') && url.includes(form.id) && resp.status() === 200) {
      try {
        if ((resp.headers()['content-type']||'').includes('json')) {
          const body = await resp.text();
          if (body.length > 500) captured = body;
        }
      } catch(e) {}
    }
  });

  console.log('加载表单设计页...');
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}/form/${form.id}/edit`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(6000);

  const text = await page.textContent('body');
  if (text.includes('该页面不知飘去何处')) {
    console.log('❌ 限流了，请等几分钟再试');
    await browser.close();
    process.exit(1);
  }

  // Screenshot
  const safeName = form.name.replace(/[\/\\:*?"<>|]/g, '_');
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${safeName}.png`), fullPage: true });
  console.log('📸 截图已保存');

  if (captured) {
    fs.writeFileSync(path.join(API_DIR, `${safeName}-schema.json`), captured);
    const parsed = parseFormSchema(JSON.parse(captured));
    if (parsed && parsed.fields.length > 0) {
      fs.writeFileSync(path.join(PARSED_DIR, `${form.name}.json`), JSON.stringify(parsed, null, 2));
      console.log(`✅ 解析完成: ${parsed.fields.length} 个字段, ${parsed.subforms.length} 个子表单`);
    } else {
      console.log('⚠️ API 获取到但解析出 0 个字段');
    }
  } else {
    console.log('⚠️ 未捕获到 API 响应（截图仍可用于参考）');
  }

  await browser.close();
  console.log('完成');
})();
