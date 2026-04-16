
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
