const { execSync } = require('child_process');
const path = 'C:\\Program Files\\nodejs;' + process.env.PATH;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const env = { ...process.env, PATH: path, AGENT_BROWSER_EXECUTABLE_PATH: edge };

function run(cmd) {
  try {
    const r = execSync('npx agent-browser ' + cmd, { encoding: 'utf8', env, stdio: ['pipe', 'pipe', 'pipe'], timeout: 15000 });
    return r.trim();
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '');
  }
}

// Wait for SPA to render
console.log('Waiting for SPA...');
run('wait 5000');

// Check what's rendered
const url = run('get url');
console.log('Current URL:', url);

// Try to get rendered text
const text = run('eval "document.body.innerText.substring(0,1000)"');
console.log('Body text:', text);

// Check for React internals or state
const html = run('eval "document.getElementById(\\\"root\\\").innerHTML.substring(0,2000)"');
console.log('Root HTML:', html);
