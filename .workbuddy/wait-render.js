const { execSync } = require('child_process');
const path = 'C:\\Program Files\\nodejs;' + process.env.PATH;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const env = { ...process.env, PATH: path, AGENT_BROWSER_EXECUTABLE_PATH: edge };

function run(cmd) {
  try {
    const r = execSync('npx agent-browser ' + cmd, { encoding: 'utf8', env, stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000 });
    return r.trim();
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '');
  }
}

// Wait long for SPA
console.log('Waiting 10s for SPA to fully render...');
run('wait 10000');

const text = run('eval "document.body.innerText.substring(0,2000)"');
console.log('Body text:', text);

const html = run('eval "document.getElementById(\\\"root\\\").innerHTML.substring(0,3000)"');
console.log('Root HTML:', html);

// If still loading, try waiting longer
if (text.includes('spin') || text === '') {
  console.log('\nStill loading, waiting 15s more...');
  run('wait 15000');
  const text2 = run('eval "document.body.innerText.substring(0,3000)"');
  console.log('Body text after 25s:', text2);
}

// Snapshot
const snap = run('snapshot -i');
console.log('Snapshot:', snap);
