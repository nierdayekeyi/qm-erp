/**
 * 从 entryMap 直接提取所有菜单项名称和类型，无需 API
 */
const fs = require('fs');
const menu = JSON.parse(fs.readFileSync('.workbuddy/jiandaoyun-screenshots/menu-data.json','utf8'));

// 建立 entryId -> 详情 的映射
const em = menu.entryMap;
const emKeys = Object.keys(em);

// 把 entryId 映射出来
const idToEntry = {};
emKeys.forEach(k => {
  const e = em[k];
  if (e.entryId) idToEntry[e.entryId] = e;
});

// 收集所有 menu 中的 entry
const allEntries = [];
menu.entryList.forEach((g, gi) => {
  if (g.child) {
    g.child.forEach(eid => {
      const detail = idToEntry[eid.id];
      if (detail) {
        allEntries.push({
          groupIdx: gi,
          groupId: g.id,
          id: eid.id,
          name: detail.name,
          type: detail.type,
          _id: detail._id
        });
      } else {
        allEntries.push({
          groupIdx: gi,
          groupId: g.id,
          id: eid.id,
          name: eid.id,
          type: 'unknown'
        });
      }
    });
  }
});

console.log('总条目:', allEntries.length);
console.log('\n按类型统计:');
const byType = {};
allEntries.forEach(e => { byType[e.type] = (byType[e.type]||0)+1; });
Object.entries(byType).forEach(([t,c]) => console.log(`  ${t}: ${c}`));

console.log('\n完整列表:');
allEntries.forEach((e,i) => {
  console.log(`${String(i+1).padStart(3)}. [${e.type}] ${e.name}`);
});

fs.writeFileSync('.workbuddy/jiandaoyun-screenshots/all-entries-named.json', JSON.stringify(allEntries, null, 2));
