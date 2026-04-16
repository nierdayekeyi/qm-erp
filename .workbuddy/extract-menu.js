const nodes = document.querySelectorAll('.fx-app-menu-tree .tree-node');
const result = [];
nodes.forEach(n => {
  const content = n.querySelector('.tree-node-content');
  const text = n.textContent?.trim();
  if (text && text.length > 0 && text.length < 60) {
    const isGroup = n.classList.contains('tree-group') || n.querySelector('.tree-node-children') !== null;
    result.push({ text, isGroup, depth: content ? parseInt(content.style.paddingLeft || '0') : 0 });
  }
});
console.log(JSON.stringify(result, null, 2));
