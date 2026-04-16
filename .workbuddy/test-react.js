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
console.log('Entering app...');
run('npx agent-browser navigate https://www.jiandaoyun.com/dashboard');
sleep(3000);
let snap = run('npx agent-browser snapshot -i');
const m = snap.match(/link "乔麦_26年夏" \[ref=(e\d+)\]/);
if (m) {
  run('npx agent-browser click @' + m[1]);
  sleep(3000);
}

// Scroll the left menu down to reveal all groups
// The menu is inside .fx-app-menu-tree
// Use eval to scroll it

const jsScroll = Buffer.from(
  'var menu = document.querySelector(".fx-app-menu-tree");' +
  'if (menu) {' +
  '  var parent = menu.parentElement || menu;' +
  '  parent.scrollTop = parent.scrollHeight;' +
  '  "scrolled-to-bottom";' +
  '} else {"no-menu"}'
).toString('base64');

console.log('Scrolling menu...');
let scrollResult = run('npx agent-browser eval -b "' + jsScroll + '"');
console.log('Scroll result:', scrollResult);

sleep(1000);

// Now get snapshot - should show more groups at bottom
snap = run('npx agent-browser snapshot -i');
const allGroupLines = snap.split(/\r?\n/).filter(l => l.includes('group "'));
console.log('Visible groups after scroll: ' + allGroupLines.length);
allGroupLines.forEach(l => console.log('  ' + l.trim().substring(0, 60)));

// Now try scrolling back up and clicking each group one by one
// But first, let's try a different approach: use eval to get React state
const jsReact = Buffer.from(
  'var tree = document.querySelector(".fx-app-menu-tree");' +
  'var key = Object.keys(tree).find(k => k.startsWith("__reactFiber") || k.startsWith("__reactInternalInstance"));' +
  'if (key) {"found-key: " + key} else {"no-react-key"}'
).toString('base64');

console.log('\nLooking for React fiber...');
let reactResult = run('npx agent-browser eval -b "' + jsReact + '"');
console.log('React:', reactResult);
