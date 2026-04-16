const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_DIR = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms';
if (!fs.existsSync(BASE_DIR)) fs.mkdirSync(BASE_DIR, { recursive: true });

const APP_ID = '69b9093170ed57cfc8a431cf';
const BASE = 'https://www.jiandaoyun.com';

const forms = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'all-forms.json'), 'utf-8'))
  .filter(f => f.type === 'form'); // Only scrape forms, not dashboards

console.log(`Scraping ${forms.length} forms...`);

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

  const results = {};

  for (let i = 0; i < forms.length; i++) {
    const form = forms[i];
    const safeName = form.name.replace(/[/\\:*?"<>|]/g, '_');
    console.log(`\n[${i+1}/${forms.length}] Scraping: ${form.group} > ${form.name}`);
    
    try {
      const formDesignUrl = `${BASE}/dashboard/app/${APP_ID}/form/${form.id}/edit`;
      await page.goto(formDesignUrl, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(5000);

      // Extract field structure from the form designer
      const formData = await page.evaluate(() => {
        // Get the form field list from the designer
        // Fields are in .form-field-item or .field-item or .widget-wrapper elements
        const fieldItems = document.querySelectorAll('.form-field-item, .fx-form-field-item, .field-wrapper');
        
        const fields = [];
        fieldItems.forEach(item => {
          const label = item.querySelector('.field-label, .fx-field-label, .form-field-label');
          const type = item.querySelector('.field-type, .widget-type, .form-field-type');
          const required = item.querySelector('.required, .field-required');
          const children = item.querySelectorAll('.sub-field-item, .child-field, .form-sub-field');
          
          const labelEl = label || item.querySelector('[class*="label"]');
          const typeEl = type || item.querySelector('[class*="type"]');
          
          let text = labelEl ? labelEl.textContent?.trim() : item.textContent?.trim()?.substring(0, 50);
          let fieldType = typeEl ? typeEl.textContent?.trim() : '';
          
          // Get all text content to understand structure
          const fullText = item.textContent?.trim();
          
          if (text && text.length < 100) {
            fields.push({
              label: text,
              type: fieldType,
              required: required ? true : false,
              text: fullText?.substring(0, 200)
            });
          }
        });
        
        // Also try to get the main form body text
        const formBody = document.querySelector('.form-body, .form-edit-area, .fx-form-body, .form-designer');
        
        return {
          fields: fields,
          bodyText: formBody ? formBody.textContent?.substring(0, 5000) : '',
          title: document.title,
        };
      });

      // Also get full page text as backup
      const pageText = await page.textContent('body');
      
      // Parse fields from page text
      const parsedFields = parseFieldsFromText(pageText, form.name);
      
      results[form.name] = {
        group: form.group,
        id: form.id,
        parsedFields,
        rawText: pageText.substring(0, 8000),
        formData
      };
      
      console.log(`  Found ${parsedFields.length} fields`);
      
    } catch (e) {
      console.log(`  ERROR: ${e.message}`);
      results[form.name] = { group: form.group, id: form.id, error: e.message };
    }
  }

  // Save all results
  fs.writeFileSync(path.join(BASE_DIR, 'all-form-structures.json'), JSON.stringify(results, null, 2));
  console.log('\nDone! Saved all form structures.');

  await browser.close();
})();

function parseFieldsFromText(text, formName) {
  const fields = [];
  
  // Look for field indicators in the text
  // Patterns: *fieldName, fieldName (required), fieldName followed by field type
  const lines = text.split(/(?=[*\n])/);
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length < 1 || trimmed.length > 80) continue;
    
    // Skip UI elements
    if (['表单设计', '流程设定', '扩展功能', '表单发布', '数据管理', '查看', '新手引导', '预览', '保存',
         '常用', '推荐字段', '单行文本', '多行文本', '数字', '日期时间', '单选按钮组', '复选框组',
         '下拉框', '下拉复选框', '成员单选', '成员多选', '部门单选', '部门多选', '分割线', '多标签页',
         '高级', '图片', '附件', '地址', '定位', '子表单', '查询选择数据', '手写签名', '流水号', '手机',
         '文字识别', '按钮', '计算', '富文本', '关联', '关联数据', '关联子表', '字段回收站',
         '字段属性', '表单属性', '点击选择字段来设置属性', '按住', '可选择多个字段', '首尾字段', '可连续选择',
         'window.jdy_config'].includes(trimmed)) continue;
    
    if (trimmed.startsWith('window.') || trimmed.startsWith('{')) continue;
    
    // Check if it looks like a field name
    if (trimmed.match(/^[\u4e00-\u9fa5a-zA-Z0-9_\/\-\+\*\s（）()]{1,60}$/)) {
      fields.push(trimmed);
    }
  }
  
  return fields;
}
