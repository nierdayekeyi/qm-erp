const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUTPUT_DIR = path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'api-schema');

// 表单名称 → entryId 映射（从已抓schema中提取，后续需要补充）
const FORMS_TO_SCRAPE = [
  // 平车生产-车间
  '车间发货任务报表', '裁剪库存', '发货报表', '车间报废报表',
  '车间库存汇总表', '车间库存明细表', '每日出勤人数',
  // 平车生产-后道
  '收货账本', '后道报废返工账本', '车间收货任务报表',
  '收货报表', '后道报废报表', '后道返修报表', '后道库存', '收发货趋势图',
  // 平车生产-仓库
  '成品入库', '成品报废/丢失/返工改码账本', '成品测试账本',
  '成品入库汇总表', '成品报废/丢失/返工/改码汇总表', '成品测试汇总表',
  '成品库存（仓库库存）', '后道收货任务报表',
  // 基础信息
  '往来单位', '往来单位汇总表', '单位名称', '颜色管理', '部位管理',
  '加工厂管理', '外发工艺管理', '成分管理', '执行标准管理', '安全技术类别管理',
  // 样板管理
  '版号名称', '版号汇总',
  // 款式信息
  '款式类型', '款号颜色', '款号信息', '款号统计', '类型统计', '款式使用说明',
];

// 首先从menu.json里获取entryId映射（如果有的话）
// 没有的话需要通过浏览器扫描左侧菜单获取

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // 拦截API响应，获取表单schema
  const capturedSchemas = {};
  page.on('response', async (response) => {
    const url = response.url();
    try {
      if (url.includes('/form/') && response.status() === 200) {
        const ct = response.headers()['content-type'] || '';
        if (ct.includes('json')) {
          const body = await response.text();
          try {
            const json = JSON.parse(body);
            if (json._id && json.name && json.content && json.content.items) {
              console.log(`  [CAPTURED] ${json.name} (${json._id})`);
              capturedSchemas[json.name] = json;
            }
          } catch(e) {}
        }
      }
    } catch(e) {}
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

  // Navigate to app
  console.log('Opening app...');
  await page.goto(`https://www.jiandaoyun.com/dashboard/app/${APP_ID}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  // 扫描左侧菜单，获取所有表单链接
  console.log('Scanning menu items...');
  const menuItems = await page.evaluate(() => {
    const items = [];
    // 简道云左侧菜单结构
    const menuElements = document.querySelectorAll('.left-menu a[href*="/entry/"], .app-menu a[href*="/entry/"], .sidebar a[href*="/entry/"]');
    menuElements.forEach(el => {
      const href = el.getAttribute('href') || '';
      const text = el.textContent?.trim();
      if (href && text && text.length < 50) {
        const match = href.match(/entry\/([a-f0-9]+)/);
        if (match) {
          items.push({ name: text, entryId: match[1], href });
        }
      }
    });
    return items;
  });
  
  console.log(`Found ${menuItems.length} menu items with entry IDs`);
  
  if (menuItems.length === 0) {
    // 尝试其他选择器
    console.log('Trying alternative menu selectors...');
    const allLinks = await page.evaluate(() => {
      const links = [];
      document.querySelectorAll('a').forEach(a => {
        const href = a.getAttribute('href') || '';
        const text = a.textContent?.trim();
        if (href && text && text.length < 50) {
          links.push({ text, href: href.substring(0, 150) });
        }
      });
      return links.slice(0, 50);
    });
    console.log('All links (first 50):');
    allLinks.forEach(l => console.log(`  ${l.text} -> ${l.href}`));
  }

  // 保存菜单映射
  const menuMap = {};
  menuItems.forEach(item => { menuMap[item.name] = item.entryId; });
  fs.writeFileSync(
    path.join(__dirname, '.workbuddy', 'jiandaoyun-forms', 'menu-entry-ids.json'),
    JSON.stringify(menuMap, null, 2)
  );
  console.log('Menu map saved');

  // 对每个目标表单，导航到设计页面抓取schema
  // 先检查已有的schema，跳过已抓取的
  const existingSchemas = fs.readdirSync(OUTPUT_DIR).map(f => f.replace('-schema.json', ''));
  console.log(`Already scraped: ${existingSchemas.length} schemas`);
  console.log(`Existing: ${existingSchemas.join(', ')}`);

  const toScrape = menuItems.filter(item => 
    FORMS_TO_SCRAPE.includes(item.name) && 
    !existingSchemas.includes(item.name) &&
    !capturedSchemas[item.name]
  );

  console.log(`\nNeed to scrape: ${toScrape.length} forms`);
  toScrape.forEach(item => console.log(`  - ${item.name} (${item.entryId})`));

  // 批量抓取 - 访问每个表单的edit页面
  for (const item of toScrape) {
    console.log(`\nScraping: ${item.name}...`);
    try {
      await page.goto(
        `https://www.jiandaoyun.com/dashboard/app/${APP_ID}/form/${item.entryId}/edit`,
        { waitUntil: 'networkidle', timeout: 30000 }
      );
      await page.waitForTimeout(3000);
      
      if (capturedSchemas[item.name]) {
        console.log(`  ✓ Got schema for ${item.name}`);
      } else {
        console.log(`  ✗ No schema captured for ${item.name}`);
      }
    } catch(e) {
      console.log(`  ✗ Error: ${e.message}`);
    }
  }

  // 保存所有抓取到的schema
  let savedCount = 0;
  for (const [name, schema] of Object.entries(capturedSchemas)) {
    if (!existingSchemas.includes(name)) {
      const filePath = path.join(OUTPUT_DIR, `${name}-schema.json`);
      fs.writeFileSync(filePath, JSON.stringify(schema, null, 2));
      console.log(`Saved: ${name}-schema.json`);
      savedCount++;
    }
  }

  console.log(`\nDone! Saved ${savedCount} new schemas. Total captured: ${Object.keys(capturedSchemas).length}`);
  await browser.close();
})();
