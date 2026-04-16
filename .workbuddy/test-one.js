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

// Enter app
run('npx agent-browser navigate https://www.jiandaoyun.com/dashboard');
sleep(3000);
let snap = run('npx agent-browser snapshot -i');
const m = snap.match(/link "乔麦_26年夏" \[ref=(e\d+)\]/);
if (m) {
  run('npx agent-browser click @' + m[1]);
  sleep(3000);
}

// Get snapshot and find 销售管理 ref
snap = run('npx agent-browser snapshot -i');
let ref = null;
const snapLines = snap.split(/\r?\n/);
for (const line of snapLines) {
  if (!line.startsWith(' ') && line.includes('group "销售管理"')) {
    const rm = line.match(/ref=(e\d+)/);
    ref = rm ? rm[1] : null;
    break;
  }
}
console.log('销售管理 ref:', ref);

if (ref) {
  // Click 销售管理
  console.log('Clicking @' + ref);
  run('npx agent-browser click @' + ref);
  sleep(2500);
  
  // Get new snapshot AFTER click
  let newSnap = run('npx agent-browser snapshot -i');
  fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\test-after-click.txt', newSnap);
  
  const newLines = newSnap.split(/\r?\n/);
  console.log('Lines after click:', newLines.length);
  
  // Parse children
  let foundGroup = false;
  let children = [];
  for (const line of newLines) {
    const trimmed = line.trim();
    if (!line.startsWith(' ') && trimmed.startsWith('- group "销售管理"')) {
      foundGroup = true;
      continue;
    }
    if (foundGroup) {
      if (!line.startsWith(' ') && trimmed.startsWith('- group "')) {
        break;
      }
      if (line.startsWith(' ') && trimmed.includes('link "')) {
        const lm = trimmed.match(/link "([^"]+)"/);
        if (lm) children.push(lm[1]);
      }
    }
  }
  console.log('Children:', JSON.stringify(children));
}
