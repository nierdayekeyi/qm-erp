var allItems = [];
var seen = new Set();

function collectItems() {
  var nodes = document.querySelectorAll('.tree-node');
  nodes.forEach(function(node) {
    var content = node.querySelector('.node-content-wrapper');
    if (!content) return;
    var nameEl = content.querySelector('.name-text');
    if (!nameEl) return;
    var text = nameEl.textContent.trim();
    if (!text || seen.has(text)) return;
    seen.add(text);
    var hasChildren = node.querySelector('.tree-node-children') !== null;
    var isExpanded = content.querySelector('.ant-tree-switcher_open') !== null || 
                     content.classList.contains('ant-tree-treenode-expanded');
    allItems.push({ text: text, hasChildren: hasChildren, expanded: isExpanded });
  });
  return allItems;
}

collectItems();
JSON.stringify(allItems);
