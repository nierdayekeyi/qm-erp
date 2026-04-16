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

function enterApp() {
  run('npx agent-browser navigate https://www.jiandaoyun.com/dashboard');
  sleep(3000);
  let snap = run('npx agent-browser snapshot -i');
  const m = snap.match(/link "乔麦_26年夏" \[ref=(e\d+)\]/);
  if (m) {
    run('npx agent-browser click @' + m[1]);
    sleep(3000);
  }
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
  const lines = snapshotText.split(/\r?\n/);
  const siblingGroupNames = new Set(groups);
  
  let parentIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith('- group "' + groupName + '"') && !lines[i].startsWith(' ')) {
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
    
    if (trimmed.startsWith('- group "')) {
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
    if (!line.startsWith(' ') && line.includes('group "' + groupName + '"')) {
      const m = line.match(/ref=(e\d+)/);
      return m ? m[1] : null;
    }
  }
  return null;
}

enterApp();

let maxIter = 80;
let iter = 0;
let noProgressCount = 0;
let snapCount = 0;

while (processed.size < groups.length && iter < maxIter) {
  iter++;
  
  let snapshot = run('npx agent-browser snapshot -i');
  if (!snapshot) { sleep(2000); continue; }
  
  let clicked = false;
  for (const group of groups) {
    if (processed.has(group)) continue;
    
    const ref = findGroupRef(snapshot, group);
    if (!ref) continue;
    
    console.log('\n[' + (processed.size+1) + '/' + groups.length + '] ' + group + ' (@' + ref + ')');
    
    run('npx agent-browser click @' + ref);
    sleep(2500);
    
    let newSnapshot = run('npx agent-browser snapshot -i');
    snapCount++;
    
    // Debug: save snapshot every 5 clicks
    if (snapCount <= 5) {
      fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\snap-' + snapCount + '.txt', newSnapshot);
    }
    
    let children = parseChildren(newSnapshot, group);
    
    // Debug: if empty, print lines around the group
    if (children.length === 0) {
      const nsLines = newSnapshot.split(/\r?\n/);
      for (let i = 0; i < nsLines.length; i++) {
        if (nsLines[i].includes(group) || nsLines[i].includes('link "')) {
          console.log('  DEBUG L' + i + ': ' + nsLines[i].substring(0, 80));
        }
      }
    }
    
    console.log('  -> ' + JSON.stringify(children));
    allData[group] = children;
    processed.add(group);
    clicked = true;
    break;
  }
  
  if (!clicked) {
    noProgressCount++;
    if (noProgressCount > 2) {
      enterApp();
      noProgressCount = 0;
    } else {
      sleep(2000);
    }
  } else {
    noProgressCount = 0;
  }
}

const outputPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json';
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log('\n=== DONE (' + processed.size + '/' + groups.length + ') ===');
