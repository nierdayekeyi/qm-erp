// 在当前页面中逐个展开菜单分组，收集所有子页面
(function() {
  return new Promise(async (resolve) => {
    const groups = document.querySelectorAll('.fx-app-menu-tree > .tree-node > .tree-node-content');
    let allData = {};
    
    for (let i = 0; i < groups.length; i++) {
      const content = groups[i];
      const nameEl = content.querySelector('.name-text');
      if (!nameEl) continue;
      
      const groupName = nameEl.textContent.trim();
      
      // 点击展开（点击内容区域）
      content.click();
      
      // 等待子菜单加载
      await new Promise(r => setTimeout(r, 2000));
      
      // 找到对应的父 tree-node，再找子节点
      const treeNode = content.closest('.tree-node');
      const children = treeNode.querySelectorAll(':scope > .tree-node-children > .tree-node > .tree-node-content .name-text');
      let childNames = [];
      children.forEach(c => {
        const t = c.textContent.trim();
        if (t) childNames.push(t);
      });
      
      allData[groupName] = childNames;
      
      // 点击收起
      const arrow = content.querySelector('.tree-switcher');
      if (arrow) {
        arrow.click();
        await new Promise(r => setTimeout(r, 500));
      }
    }
    
    resolve(JSON.stringify(allData, null, 2));
  });
})();
