const fs = require('fs');
const menu = JSON.parse(fs.readFileSync('.workbuddy/jiandaoyun-screenshots/menu-data.json','utf8'));
console.log('menu keys:', Object.keys(menu));
console.log('entryList[0] keys:', Object.keys(menu.entryList[0]));
console.log('entryList[0] sample:', JSON.stringify(menu.entryList[0]).substring(0, 400));
console.log('\n总分组:', menu.entryList.length);
let total = 0;
menu.entryList.forEach((g, i) => {
  const ids = (g.child || []).map(c => c.id);
  total += ids.length;
  console.log(`分组${i}: id=${g.id}, 子项=${ids.length}, 前3个=${ids.slice(0,3).join(',')}`);
});
console.log('总entry:', total);
