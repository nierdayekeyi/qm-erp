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

// Try to get cookies for API calls
const cookies = run('cookies');
console.log('COOKIES:', cookies.substring(0, 2000));

// Try eval with return
const result = run('eval "(() => { const els = document.querySelectorAll(\\\'[class*=entry]\\\'); return els.length + \\\' entries\\\'; })()"');
console.log('Entries:', result);
