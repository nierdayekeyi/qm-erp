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

// 先从 snapshot 获取当前所有可见的 text 元素（group + link）
function getSnapshot() {
  const result = execSync('npx agent-browser snapshot -i', {
    encoding: 'utf8',
    shell: 'cmd.exe',
    env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
  });
  return result;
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
  
  // 用 eval 找到对应的 group ref 并点击
  // 方法：获取所有 group/link 的文本和 ref，找到匹配的 group 的 ref，然后用 click
  const snapshotText = getSnapshot();
  
  // 解析 snapshot 找到 group 的 ref
  const groupRegex = new RegExp('group "' + group.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '" \\[ref=(e\\d+)\\]');
  const match = snapshotText.match(groupRegex);
  
  if (match) {
    const ref = match[1];
    console.log('Found ref:', ref);
    
    // 点击 group（会展开子菜单并导航）
    execSync('npx agent-browser click ' + ref, {
      encoding: 'utf8',
      shell: 'cmd.exe',
      env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
    });
    
    sleep(2500);
    
    // 再次 snapshot 收集展开后的子菜单
    const newSnapshot = getSnapshot();
    
    // 找当前展开的 group 下的所有 link 子项
    // 策略：找到 group 行之后的 link 行，直到下一个 group 行
    const lines = newSnapshot.split('\n');
    let foundGroup = false;
    let children = [];
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.includes('group "' + group + '"')) {
        foundGroup = true;
        continue;
      }
      if (foundGroup) {
        const linkMatch = trimmed.match(/link "([^"]+)" \[ref=/);
        if (linkMatch) {
          children.push(linkMatch[1]);
        }
        // 遇到下一个 group 就停
        if (trimmed.includes('group "') && !trimmed.includes('"' + group + '"')) {
          break;
        }
      }
    }
    
    console.log('Children:', JSON.stringify(children));
    allData[group] = children;
  } else {
    console.log('Group not found in snapshot');
    allData[group] = [];
  }
}

// 保存结果
const outputPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-menus.json';
fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
console.log('\n=== DONE ===');
console.log('Saved to jiandaoyun-menus.json');
