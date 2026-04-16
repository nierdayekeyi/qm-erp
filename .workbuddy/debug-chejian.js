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

// Find and click 平车生产-车间
snap = run('npx agent-browser snapshot -i');
const lines = snap.split(/\r?\n/);
for (const line of lines) {
  if (!line.startsWith(' ') && line.includes('group "平车生产-车间"')) {
    const rm = line.match(/ref=(e\d+)/);
    if (rm) {
      console.log('Clicking 平车生产-车间 @' + rm[1]);
      run('npx agent-browser click @' + rm[1]);
      sleep(2500);
      break;
    }
  }
}

let newSnap = run('npx agent-browser snapshot -i');
fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\chejian-snap.txt', newSnap);

// Print group and link lines
const newLines = newSnap.split(/\r?\n/);
newLines.forEach((line, idx) => {
  if (line.includes('group "') || line.includes('link "')) {
    console.log('L' + idx + ': ' + line);
  }
});
