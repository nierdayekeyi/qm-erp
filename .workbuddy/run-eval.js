const fs = require('fs');
const { execSync } = require('child_process');

function runEval(jsCode) {
  const b64 = Buffer.from(jsCode).toString('base64');
  const result = execSync('npx agent-browser eval -b "' + b64 + '"', {
    encoding: 'utf8',
    shell: 'cmd.exe',
    env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
  });
  return result.trim();
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

const groups = [
  "销售管理", "平车生产-车间", "平车生产-后道", "平车生产-仓库", "任务中心",
  "基础信息", "样板管理", "款式信息", "辅料仓库", "面料仓库",
  "工艺管理", "成衣管理", "裁剪管理", "毛衣生产", "员工管理",
  "财务管理", "仓库管理", "销售统计", "销售统计-财务", "财务统计",
  "原料统计", "原料统计-财务", "经营报表", "统计汇总", "系统使用说明",
  "供应商面料管理", "盘点统计表"
];

let allData = {};

for (let i = 0; i < groups.length; i++) {
  const group = groups[i];
  console.log('\n--- (' + (i+1) + '/' + groups.length + ') ' + group + ' ---');
  
  // 标记目标分组
  runEval(
    'var items = document.querySelectorAll(".fx-app-menu-tree > .tree-node > .node-content-wrapper .name-text");' +
    'for (var j = 0; j < items.length; j++) {' +
    '  if (items[j].textContent.trim() === "' + group + '") {' +
    '    items[j].closest(".tree-node").setAttribute("data-target", "yes");' +
    '  }' +
    '}' +
    '"marked";'
  );
  
  // 点击展开（点击 fx-entry-node 链接）
  const clickResult = runEval(
    'var target = document.querySelector(".fx-app-menu-tree .tree-node[data-target=yes] > .node-content-wrapper .fx-entry-node");' +
    'if (target) { target.click(); "clicked"; } else { "not-found"; }'
  );
  console.log('Click:', clickResult);
  
  // 等待子菜单加载
  sleep(2500);
  
  // 收集子菜单
  const childrenStr = runEval(
    'var treeNode = document.querySelector(".fx-app-menu-tree .tree-node[data-target=yes]");' +
    'var children = treeNode ? treeNode.querySelectorAll(":scope > .tree-node-children > .tree-node > .node-content-wrapper .name-text") : [];' +
    'var arr = [];' +
    'children.forEach(function(n) { arr.push(n.textContent.trim()); });' +
    'JSON.stringify(arr);'
  );
  console.log('Children:', childrenStr);
  
  try {
    allData[group] = JSON.parse(childrenStr);
  } catch(e) {
    allData[group] = [];
    console.log('Parse error:', e.message);
  }
  
  // 清除标记
  runEval('var t = document.querySelector(".fx-app-menu-tree .tree-node[data-target]"); if(t) t.removeAttribute("data-target"); "ok"');
  
  sleep(1000);
}

// 保存结果
const outputPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json';
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log('\n=== DONE - Saved to jiandaoyun-menus.json ===');
