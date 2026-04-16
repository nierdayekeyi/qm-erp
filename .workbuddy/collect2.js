var names = document.querySelectorAll('.name-text');
var arr = [];
names.forEach(function(n) { arr.push(n.textContent.trim()); });
JSON.stringify(arr);
