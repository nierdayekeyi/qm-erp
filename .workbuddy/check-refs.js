const fs = require('fs');
const { execSync } = require('child_process');

function run(cmd) {
  try {
    return execSync(cmd, {
      encoding: 'utf8',
      shell: 'cmd.exe',
      env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
    }).trim();
  } catch(e) { return ''; }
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

// Get snapshot and find ALL elements with ref=e20
snap = run('npx agent-browser snapshot -i');
const lines = snap.split(/\r?\n/);
console.log('All elements with ref=e20:');
lines.forEach((line, idx) => {
  if (line.includes('ref=e20]')) {
    console.log('L' + idx + ': ' + line.substring(0, 120));
  }
});

console.log('\nAll elements with ref=e12 (款式信息):');
lines.forEach((line, idx) => {
  if (line.includes('ref=e12]')) {
    console.log('L' + idx + ': ' + line.substring(0, 120));
  }
});

console.log('\nAll elements with ref=e5 (销售管理):');
lines.forEach((line, idx) => {
  if (line.includes('ref=e5]')) {
    console.log('L' + idx + ': ' + line.substring(0, 120));
  }
});
