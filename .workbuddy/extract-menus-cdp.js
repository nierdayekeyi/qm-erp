const { chromium } = require('playwright');

(async () => {
  // agent-browser 默认用 9222 端口
  try {
    const browser = await chromium.connectOverCDP('http://localhost:9222');
    const contexts = browser.contexts();
    const page = contexts[0].pages()[0];
    
    const url = page.url();
    console.log('Current URL:', url);
    
    // 获取所有分组
    const groups = await page.$$eval('.fx-app-menu-tree > .tree-node > .tree-node-content', (els) => {
      return els.map(el => {
        const nameEl = el.querySelector('.name-text');
        return nameEl ? nameEl.textContent.trim() : null;
      }).filter(Boolean);
    });
    
    console.log('Groups:', JSON.stringify(groups, null, 2));
    
    // 逐个展开并收集子菜单
    let allData = {};
    
    for (const groupName of groups) {
      // 找到对应的分组内容元素
      const groupContents = await page.$$('.fx-app-menu-tree > .tree-node > .tree-node-content');
      for (const content of groupContents) {
        const name = await content.$eval('.name-text', el => el.textContent.trim());
        if (name !== groupName) continue;
        
        // 点击展开
        await content.click();
        await page.waitForTimeout(2000);
        
        // 找子菜单
        const treeNode = await content.evaluateHandle(el => el.closest('.tree-node'));
        const children = await treeNode.$$eval(':scope > .tree-node-children > .tree-node > .tree-node-content', (els) => {
          return els.map(el => {
            const nameEl = el.querySelector('.name-text');
            return nameEl ? nameEl.textContent.trim() : null;
          }).filter(Boolean);
        }).catch(() => []);
        
        allData[groupName] = children;
        console.log(groupName + ': ' + JSON.stringify(children));
        
        // 点击收起
        try {
          await content.click();
          await page.waitForTimeout(500);
        } catch(e) {}
        
        break;
      }
    }
    
    // 写入文件
    const fs = require('fs');
    fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json', JSON.stringify(allData, null, 2));
    console.log('\nSaved to jiandaoyun-menus.json');
    
  } catch(e) {
    console.log('Error:', e.message);
    console.log('CDP not available, trying alternative...');
  }
})();
