const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function run(cmd, timeout) {
  try {
    return execSync('npx agent-browser ' + cmd, {
      encoding: 'utf8',
      timeout: timeout || 30000,
      env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
    }).trim();
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '');
  }
}

function evalJs(js) {
  // Write JS to temp file to avoid PowerShell escaping issues
  const tmpFile = path.join(__dirname, '_eval_tmp.js');
  fs.writeFileSync(tmpFile, js, 'utf8');
  const result = run('eval-file ' + tmpFile);
  return result;
}

const outDir = path.join(__dirname, 'jdy-pages');

// Step 1: Navigate to app
console.log('=== Step 1: Navigate to app ===');
run('open https://www.jiandaoyun.com/dashboard#/app/5af3c8197c03da518c20e056');
run('wait 5000');

// Step 2: Get all top-level menu items
console.log('=== Step 2: Get top-level menu ===');
const menuResult = run('eval "JSON.stringify([...document.querySelectorAll(\\\".tree-node > .node-content-wrapper .name-text\\\")].map(e=>e.textContent.trim()))"');
console.log('Top menu:', menuResult);

// Step 3: For each top-level item, try to expand it by clicking the arrow/expand button
// The tree nodes have expand arrows. Let's find them.
console.log('=== Step 3: Find expand buttons ===');
const expandResult = run('eval "JSON.stringify([...document.querySelectorAll(\\\".tree-node > .node-content-wrapper\\\")] .slice(0,5).map((n,i)=>({idx:i, cls:n.className, hasArrow:!!n.querySelector(\\\".arrow\\\"), text:n.querySelector(\\\".name-text\\\")?.textContent?.trim()})))"');
console.log('Expand info:', expandResult);

// Step 4: Click each tree node to expand and collect sub-items
console.log('=== Step 4: Expand all tree nodes ===');

const jsGetTree = `
const nodes = document.querySelectorAll('.tree-node > .node-content-wrapper');
const result = [];
nodes.forEach((node, idx) => {
  const nameEl = node.querySelector('.name-text');
  const text = nameEl ? nameEl.textContent.trim() : '';
  // Check if this node has children or is expandable
  const parentNode = node.closest('.tree-node');
  const hasChildren = parentNode && (parentNode.classList.contains('tree-group') || !!parentNode.querySelector('.tree-node-children'));
  result.push({ idx, text, hasChildren });
});
JSON.stringify(result);
`;

const treeInfo = evalJs(jsGetTree);
console.log('Tree structure:', treeInfo);

// Step 5: Click the first few nodes and see what happens
for (let i = 0; i < 3; i++) {
  console.log('\\n=== Clicking node ' + i + ' ===');
  run('eval "document.querySelectorAll(\\\".tree-node > .node-content-wrapper\\\")[' + i + '].click()"');
  run('wait 2000');
  const text = run('eval "document.body.innerText.substring(0,500)"');
  console.log('Page content after click:', text.substring(0, 200));
  // Go back
  run('open https://www.jiandaoyun.com/dashboard#/app/5af3c8197c03da518c20e056');
  run('wait 3000');
}
