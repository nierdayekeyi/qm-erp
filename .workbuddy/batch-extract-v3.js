const fs = require('fs');
const { execSync } = require('child_process');

function run(cmd) {
  try {
    return execSync(cmd, {
      encoding: 'utf8',
      shell: 'cmd.exe',
      env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
    }).trim();
  } catch(e) {
    return ''; // Ignore errors for snapshot
  }
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function getSnapshot() {
  return run('npx agent-browser snapshot -i');
}

function parseChildren(snapshotText, groupName) {
  const lines = snapshotText.split('\n');
  let foundGroup = false;
  let children = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.includes('group "' + groupName + '"')) {
      foundGroup = true;
      continue;
    }
    if (foundGroup) {
      const linkMatch = trimmed.match(/link "([^"]+)" \[ref=/);
      if (linkMatch) {
        children.push(linkMatch[1]);
      }
      if (trimmed.includes('group "') && !trimmed.includes('"' + groupName + '"')) {
        break;
      }
    }
  }
  return children;
}

function findGroupRef(snapshotText, groupName) {
  const match = snapshotText.match(new RegExp('group "' + groupName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '" \\[ref=(e\\d+)\\]'));
  return match ? match[1] : null;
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
let processed = new Set();

// 循环处理：每次 snapshot 找到第一个未处理的 group，点击它
let maxIterations = 100;
let iteration = 0;

while (processed.size < groups.length && iteration < maxIterations) {
  iteration++;
  let snapshot = getSnapshot();
  
  // 找到第一个未处理的 group
  let found = false;
  for (const group of groups) {
    if (processed.has(group)) continue;
    
    const ref = findGroupRef(snapshot, group);
    if (ref) {
      console.log('\n--- (' + (processed.size + 1) + '/' + groups.length + ') ' + group + ' (ref=' + ref + ') ---');
      
      // 先解析当前 snapshot 中的子菜单（如果已展开）
      let children = parseChildren(snapshot, group);
      
      if (children.length > 0) {
        // 已展开，直接使用
        console.log('Already expanded, children:', JSON.stringify(children));
      } else {
        // 未展开，点击展开
        run('npx agent-browser click ' + ref);
        sleep(2500);
        
        // 重新获取 snapshot 解析
        snapshot = getSnapshot();
        children = parseChildren(snapshot, group);
        console.log('Expanded, children:', JSON.stringify(children));
      }
      
      allData[group] = children;
      processed.add(group);
      found = true;
      break; // 每次只处理一个
    }
  }
  
  if (!found) {
    console.log('No more groups found in snapshot. Remaining:', groups.filter(g => !processed.has(g)));
    break;
  }
  
  sleep(500);
}

// 保存结果
const outputPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json';
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log('\n=== ALL DONE (processed ' + processed.size + '/' + groups.length + ') ===');
console.log('Saved to jiandaoyun-menus.json');
