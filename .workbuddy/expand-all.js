var allItems = [];
var expanded = new Set();
var nodes = document.querySelectorAll('.tree-node .node-content-wrapper');
for (var i = 0; i < nodes.length; i++) {
  var n = nodes[i];
  var nt = n.querySelector('.name-text');
  if (!nt) continue;
  var text = nt.textContent.trim();
  if (expanded.has(text)) continue;
  expanded.add(text);
  
  // Check if it has a toggle arrow (expandable group)
  var toggle = n.querySelector('.tree-switcher');
  var childrenContainer = n.closest('.tree-node').querySelector(':scope > .tree-node-children');
  
  if (toggle && !childrenContainer) {
    // Click to expand
    toggle.click();
  }
}
JSON.stringify([...expanded]);
