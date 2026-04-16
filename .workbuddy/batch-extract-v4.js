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

function parseChildren(snapshotText, groupName) {
  const lines = snapshotText.split('\r\n');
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
  // Escape special regex chars
  const escaped = groupName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = snapshotText.match(new RegExp('group "' + escaped + '" \\[ref=(e\\d+)\\]'));
  return match ? match[1] : null;
}

let maxIter = 60;
let iter = 0;

while (processed.size < groups.length && iter < maxIter) {
  iter++;
  
  let snapshot = run('npx agent-browser snapshot -i');
  if (!snapshot || snapshot.length === 0) {
    console.log('Empty snapshot, waiting...');
    sleep(2000);
    continue;
  }
  
  let found = false;
  for (const group of groups) {
    if (processed.has(group)) continue;
    
    const ref = findGroupRef(snapshot, group);
    if (!ref) continue;
    
    console.log('\n--- (' + (processed.size + 1) + '/' + groups.length + ') ' + group + ' (@' + ref + ') ---');
    
    // 点击 group（使用 @ref 方式）
    run('npx agent-browser click @' + ref);
    sleep(2500);
    
    // 重新获取 snapshot
    snapshot = run('npx agent-browser snapshot -i');
    let children = parseChildren(snapshot, group);
    
    console.log('Children: ' + JSON.stringify(children));
    allData[group] = children;
    processed.add(group);
    found = true;
    break;
  }
  
  if (!found) {
    console.log('No unprocessed groups found. Remaining: ' + groups.filter(g => !processed.has(g)).join(', '));
    break;
  }
}

const outputPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json';
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log('\n=== DONE (' + processed.size + '/' + groups.length + ') ===');
