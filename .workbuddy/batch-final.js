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
    return '';
  }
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

function parseChildren(snapshotText, groupName) {
  const lines = snapshotText.split(/\r?\n/);
  const siblingGroupNames = new Set(groups);
  
  let parentIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!lines[i].startsWith(' ') && trimmed.startsWith('- group "' + groupName + '"')) {
      parentIdx = i;
      break;
    }
  }
  if (parentIdx === -1) return [];
  
  let children = [];
  for (let i = parentIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    if (line.startsWith('  ') && trimmed.includes('link "')) {
      const lm = trimmed.match(/link "([^"]+)"/);
      if (lm) children.push(lm[1]);
      continue;
    }
    
    if (!line.startsWith(' ') && trimmed.startsWith('- group "')) {
      const gm = trimmed.match(/group "([^"]+)"/);
      if (gm && siblingGroupNames.has(gm[1]) && gm[1] !== groupName) {
        break;
      }
    }
  }
  return children;
}

function findGroupRef(snapshotText, groupName) {
  const lines = snapshotText.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!line.startsWith(' ') && trimmed.startsWith('- group "' + groupName + '"')) {
      const m = trimmed.match(/ref=(e\d+)/);
      return m ? m[1] : null;
    }
  }
  return null;
}

// Process each group: enter app -> find target group -> click -> parse -> next
for (let i = 0; i < groups.length; i++) {
  const group = groups[i];
  console.log('\n[' + (i+1) + '/' + groups.length + '] ' + group);
  
  // Step 1: Navigate to dashboard
  run('npx agent-browser navigate https://www.jiandaoyun.com/dashboard');
  sleep(3000);
  
  // Step 2: Click into 乔麦 app
  let snap = run('npx agent-browser snapshot -i');
  const linkMatch = snap.match(/link "乔麦_26年夏" \[ref=(e\d+)\]/);
  if (!linkMatch) {
    console.log('  ERROR: Cannot find app link');
    allData[group] = [];
    continue;
  }
  
  run('npx agent-browser click @' + linkMatch[1]);
  sleep(3000);
  
  // Step 3: Get snapshot in app, find target group ref
  snap = run('npx agent-browser snapshot -i');
  const ref = findGroupRef(snap, group);
  
  if (!ref) {
    console.log('  ERROR: Group not found in menu');
    allData[group] = [];
    continue;
  }
  
  console.log('  ref=' + ref);
  
  // Step 4: Click the group
  run('npx agent-browser click @' + ref);
  sleep(2500);
  
  // Step 5: Parse children from new snapshot
  let newSnap = run('npx agent-browser snapshot -i');
  let children = parseChildren(newSnap, group);
  
  console.log('  -> ' + JSON.stringify(children));
  allData[group] = children;
}

const outputPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json';
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log('\n=== ALL DONE ===');
