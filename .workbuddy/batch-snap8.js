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

// Click 款式信息 @e12
snap = run('npx agent-browser snapshot -i');
console.log('Before click: lines with group/link');
const beforeLines = snap.split(/\r?\n/);
beforeLines.forEach((line, idx) => {
  if (line.includes('款式信息') || (idx >= 19 && idx <= 25)) {
    console.log('L' + idx + ': ' + line.substring(0, 100));
  }
});

run('npx agent-browser click @e12');
sleep(2500);

let newSnap = run('npx agent-browser snapshot -i');
fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\snap-ksxx-after.txt', newSnap);

console.log('\nAfter click: lines with group/link');
const afterLines = newSnap.split(/\r?\n/);
console.log('Total lines:', afterLines.length);
afterLines.forEach((line, idx) => {
  if (line.includes('款式信息') || line.includes('link "')) {
    console.log('L' + idx + ': ' + line.substring(0, 100));
  }
});
