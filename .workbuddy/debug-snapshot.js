const fs = require('fs');
const { execSync } = require('child_process');

function run(cmd) {
  return execSync(cmd, {
    encoding: 'utf8',
    shell: 'cmd.exe',
    env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
  }).trim();
}

// Step 1: Get snapshot before click
console.log('=== BEFORE CLICK ===');
let snap = run('npx agent-browser snapshot -i');
fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\snap-before.txt', snap);
console.log('Lines:', snap.split(/\r?\n/).length);

// Find "销售管理" ref
const match = snap.match(/group "销售管理" \[ref=(e\d+)\]/);
if (match) {
  console.log('Found 销售管理 at @' + match[1]);
  
  // Step 2: Click it
  console.log('Clicking...');
  run('npx agent-browser click @' + match[1]);
  
  // Wait
  console.log('Waiting...');
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000);
  
  // Step 3: Get snapshot after click
  console.log('=== AFTER CLICK ===');
  snap = run('npx agent-browser snapshot -i');
  fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\snap-after.txt', snap);
  console.log('Lines:', snap.split(/\r?\n/).length);
  
  // Print lines containing "销售管理" or "link"
  const lines = snap.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (line.includes('销售管理') || line.includes('link "')) {
      console.log('L' + idx + ': ' + line);
    }
  });
} else {
  console.log('销售管理 not found in snapshot');
}
