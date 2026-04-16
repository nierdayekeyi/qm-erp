var tree = document.querySelector('.fx-app-menu-tree');
var fiberKey = '__reactInternalInstance$de0isn8o6xp';
var fiber = tree[fiberKey];
var c = fiber;
for (var i = 0; i < 5; i++) { c = c.return; }
var td = c.memoizedProps.treeData;
var result = {};
td.forEach(function(item) {
  var name = String(item.title);
  var children = [];
  if (item.children) {
    item.children.forEach(function(child) {
      children.push(String(child.title));
    });
  }
  result[name] = children;
});
JSON.stringify(result);
