const fs = require('fs');
const { execSync } = require('child_process');

function run(cmd) {
  return execSync(cmd, {
    encoding: 'utf8',
    shell: 'cmd.exe',
    env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
  }).trim();
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

// 所有分组名
const groups = [
  "销售管理", "平车生产-车间", "平车生产-后道", "平车生产-仓库", "任务中心",
  "基础信息", "样板管理", "款式信息", "辅料仓库", "面料仓库",
  "工艺管理", "成衣管理", "裁剪管理", "毛衣生产", "员工管理",
  "财务管理", "仓库管理", "销售统计", "销售统计-财务", "财务统计",
  "原料统计", "原料统计-财务", "经营报表", "统计汇总", "系统使用说明",
  "供应商面料管理", "盘点统计表"
];

let allData = {};

// "销售管理" 已展开，从当前 snapshot 开始
function parseSnapshotChildren(snapshotText, groupName) {
  const lines = snapshotText.split('\n');
  let foundGroup = false;
  let children = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // 找到目标 group
    if (trimmed.includes('group "' + groupName + '"')) {
      foundGroup = true;
      continue;
    }
    
    if (foundGroup) {
      // 收集 link 子项（子表单页面）
      const linkMatch = trimmed.match(/link "([^"]+)" \[ref=/);
      if (linkMatch) {
        children.push(linkMatch[1]);
      }
      // 遇到下一个 group 就停
      if (trimmed.includes('group "') && !trimmed.includes('"' + groupName + '"')) {
        break;
      }
    }
  }
  
  return children;
}

// 先处理第一个已展开的 "销售管理"
console.log('--- (1/27) 销售管理 (already expanded) ---');
let snapshot = run('npx agent-browser snapshot -i');
let children = parseSnapshotChildren(snapshot, '销售管理');
console.log('Children:', JSON.stringify(children));
allData['销售管理'] = children;

// 逐个处理剩余分组
for (let i = 1; i < groups.length; i++) {
  const group = groups[i];
  console.log('\n--- (' + (i+1) + '/' + groups.length + ') ' + group + ' ---');
  
  // 用 nth-child 选择器点击第 (i+1) 个分组的 node-content
  const selector = '.fx-app-menu-tree > .tree-node:nth-child(' + (i+1) + ') > .node-content-wrapper > .node-content';
  
  try {
    run('npx agent-browser click "' + selector + '"');
    sleep(2000);
    
    snapshot = run('npx agent-browser snapshot -i');
    children = parseSnapshotChildren(snapshot, group);
    
    console.log('Children:', JSON.stringify(children));
    allData[group] = children;
  } catch(e) {
    console.log('Error:', e.message);
    allData[group] = [];
  }
  
  sleep(500);
}

// 保存结果
const outputPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json';
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log('\n=== ALL DONE ===');
console.log('Saved to jiandaoyun-menus.json');
