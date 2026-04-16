const { execSync } = require('child_process');
const path = 'C:\\Program Files\\nodejs;' + process.env.PATH;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const env = { ...process.env, PATH: path, AGENT_BROWSER_EXECUTABLE_PATH: edge };

function run(cmd) {
  try {
    const r = execSync('npx agent-browser ' + cmd, { encoding: 'utf8', env, stdio: ['pipe', 'pipe', 'pipe'] });
    return r.trim();
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '') + e.message;
  }
}

// Check if content is in iframe
const iframes = run('eval "document.querySelectorAll(\'iframe\').length"');
console.log('iframes:', iframes);

const bodyText = run('eval "document.body.innerText.substring(0, 500)"');
console.log('body:', bodyText);

const allText = run('eval "JSON.stringify([...document.querySelectorAll(\'*\')].filter(e=>e.children.length===0&&e.textContent.trim().length>0).map(e=>e.textContent.trim()).slice(0,50))"');
console.log('texts:', allText);
