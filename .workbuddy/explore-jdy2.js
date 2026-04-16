const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const baseDir = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy';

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

// Step 1: Navigate to app
console.log('=== Step 1: Navigate to app ===');
run('open https://www.jiandaoyun.com/dashboard#/app/5af3c8197c03da518c20e056');
run('wait 5000');

// Step 2: Get all top-level menu items
console.log('=== Step 2: Get top-level menu ===');
const menuResult = run('snapshot -i');
console.log('Snapshot:', menuResult);

// Step 3: Check tree structure
console.log('=== Step 3: Tree structure ===');
const tmpFile = path.join(baseDir, '_eval.js');

// Write eval script
const evalScript = `
const nodes = document.querySelectorAll('.tree-node > .node-content-wrapper');
const result = [];
nodes.forEach((node, idx) => {
  const nameEl = node.querySelector('.name-text');
  const text = nameEl ? nameEl.textContent.trim() : '';
  const parentNode = node.closest('.tree-node');
  const hasChildren = parentNode && (parentNode.classList.contains('tree-group') || !!parentNode.querySelector(':scope > .tree-node-children'));
  result.push({ idx, text, hasChildren });
});
JSON.stringify(result);
`;
fs.writeFileSync(tmpFile, evalScript, 'utf8');
const treeInfo = run('eval "' + evalScript.replace(/"/g, '\\"').replace(/\n/g, ' ') + '"');
console.log('Tree:', treeInfo);

// Step 4: Get the arrow/expand elements
const arrowScript = `
const arrows = document.querySelectorAll('.node-content-wrapper .arrow, .node-content-wrapper .tree-arrow, .node-content-wrapper [class*=arrow], .node-content-wrapper [class*=expand], .node-content-wrapper [class*=toggle]');
JSON.stringify([...arrows].slice(0,10).map((a,i) => ({idx:i, tag:a.tagName, cls:a.className, parentText: a.closest('.node-content-wrapper')?.querySelector('.name-text')?.textContent?.trim()})));
`;
fs.writeFileSync(tmpFile, arrowScript, 'utf8');
const arrowInfo = run('eval "' + arrowScript.replace(/"/g, '\\"').replace(/\n/g, ' ') + '"');
console.log('Arrows:', arrowInfo);
