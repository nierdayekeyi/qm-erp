var tree = document.querySelector('.fx-app-menu-tree');
var firstGroup = tree.querySelector(':scope > .tree-node');
var children = firstGroup.querySelectorAll(':scope > .tree-node-children > .tree-node');
var names = [];
children.forEach(function(c) {
  var n = c.querySelector('.name-text');
  if (n) names.push(n.textContent.trim());
});
JSON.stringify({count: children.length, names: names});
