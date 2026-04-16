const menu = JSON.parse(require('fs').readFileSync('.workbuddy/jiandaoyun-screenshots/menu-data.json','utf8'));
const em = menu.entryMap;
const emKeys = Object.keys(em);

// 建立 id -> 详情
const byId = {};
emKeys.forEach(k => {
  const e = em[k];
  if (e.entryId) byId[e.entryId] = e;
});

// 看几个 dash 的原始结构
const entries = JSON.parse(require('fs').readFileSync('.workbuddy/jiandaoyun-screenshots/all-entries-named.json','utf8'));
const dashes = entries.filter(e => e.type === 'dash');
console.log('dash 原始数据结构（前5个）:');
dashes.slice(0,5).forEach(d => {
  const raw = byId[d.id];
  console.log(JSON.stringify(raw, null, 2));
});

// 也检查 form 类型做对比
const forms = entries.filter(e => e.type === 'form');
console.log('\nform 原始数据结构（前2个）:');
forms.slice(0,2).forEach(f => {
  const raw = byId[f.id];
  console.log(JSON.stringify(raw, null, 2));
});
