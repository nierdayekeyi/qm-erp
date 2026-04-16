// 批量展开简道云菜单分组并收集所有子页面
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.connectOverCDP('http://localhost:9222');
  const contexts = browser.contexts();
  const page = contexts[0].pages()[0];
  
  // 获取所有 group 元素
  const groups = await page.$$('.fx-app-menu-tree .tree-node');
  
  let allData = {};
  
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    const nameEl = await group.$('.name-text');
    if (!nameEl) continue;
    
    const groupName = await nameEl.textContent();
    const trimmed = groupName.trim();
    
    // 点击展开
    const toggleEl = await group.$('.tree-node-content');
    if (toggleEl) {
      await toggleEl.click();
      await page.waitForTimeout(1500);
    }
    
    // 收集子菜单
    const children = await group.$$('.tree-node-children .name-text');
    let childNames = [];
    for (const child of children) {
      const text = await child.textContent();
      childNames.push(text.trim());
    }
    
    allData[trimmed] = childNames;
    console.log(JSON.stringify({group: trimmed, children: childNames}));
    
    // 收起（点击箭头）
    const arrowEl = await group.$('.tree-switcher');
    if (arrowEl) {
      try { await arrowEl.click(); await page.waitForTimeout(500); } catch(e) {}
    }
  }
  
  console.log('\n=== COMPLETE ===');
  console.log(JSON.stringify(allData, null, 2));
  
  await browser.close();
})();
