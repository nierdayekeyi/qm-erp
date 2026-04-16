var gs = document.querySelectorAll('.fx-app-menu-tree > .tree-node > .tree-node-content');
var names = [];
gs.forEach(function(g) {
  var n = g.querySelector('.name-text');
  if (n) names.push(n.textContent.trim());
});
return JSON.stringify(names);
