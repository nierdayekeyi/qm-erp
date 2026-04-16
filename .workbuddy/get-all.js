var groups = document.querySelectorAll('.tree-node .node-content-wrapper');
var allNames = new Set();
groups.forEach(function(g) {
  var nt = g.querySelector('.name-text');
  if (nt) allNames.add(nt.textContent.trim());
});
JSON.stringify([...allNames]);
