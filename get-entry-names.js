/**
 * 从已有 schema 建映射，然后批量 API 获取所有 entry 名称
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT = '.workbuddy/jiandaoyun-screenshots';

// schema id->name 映射
const files = fs.readdirSync('.workbuddy/jiandaoyun-forms/api-schema/');
const idNameMap = {};
files.forEach(f => {
  try {
    const d = JSON.parse(fs.readFileSync('.workbuddy/jiandaoyun-forms/api-schema/'+f,'utf8'));
    if (d.entryId && d.name) idNameMap[d.entryId] = d.name;
  } catch {}
});
console.log('schema 映射:', Object.keys(idNameMap).length);

// menu entry IDs
const menu = JSON.parse(fs.readFileSync(path.join(OUT,'menu-data.json'),'utf8'));
const allIDs = [];
menu.entryList.forEach(g => {
  if (g.child) g.child.forEach(e => { if (e.id) allIDs.push(e.id); });
});
console.log('menu entries:', allIDs.length);

// 读取之前保存的 auth_token
const cookieFile = path.join(OUT,'cookies.json');
let token = '';
if (fs.existsSync(cookieFile)) {
  try {
    const cookies = JSON.parse(fs.readFileSync(cookieFile,'utf8'));
    const t = cookies.find(c => c.name === 'auth_token');
    if (t) token = t.value;
  } catch {}
}

// 读取之前保存的 entry name（如果有）
const namedFile = path.join(OUT,'all-entries-named.json');
let existing = {};
if (fs.existsSync(namedFile)) {
  try {
    JSON.parse(fs.readFileSync(namedFile,'utf8')).forEach(e => { existing[e.id] = e.name; });
    console.log('已有名称:', Object.keys(existing).length);
  } catch {}
}

function fetchEntryName(id) {
  return new Promise(resolve => {
    const opts = {
      hostname: 'www.jiandaoyun.com',
      path: `/_/app/${APP_ID}/entry/${id}`,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Referer': `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    };
    if (token) opts.headers['Cookie'] = `auth_token=${encodeURIComponent(token)}`;
    const req = https.get(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try {
          const d = JSON.parse(raw);
          resolve(d.entry?.title || d.name || idNameMap[id] || id);
        } catch { resolve(idNameMap[id] || id); }
      });
    });
    req.on('error', () => resolve(idNameMap[id] || id));
    req.setTimeout(12000, () => { req.destroy(); resolve(idNameMap[id] || id); });
  });
}

async function main() {
  const result = [];
  for (let i = 0; i < allIDs.length; i++) {
    const id = allIDs[i];
    let name = existing[id];
    if (!name) {
      name = await fetchEntryName(id);
      await new Promise(r => setTimeout(r, 300));
    }
    result.push({ id, name });
    process.stdout.write(`\r[${i+1}/${allIDs.length}] ${name.substring(0,40)}`);
  }
  console.log('\n完成');
  fs.writeFileSync(namedFile, JSON.stringify(result, null, 2));
  result.forEach((e,i) => console.log(`${String(i+1).padStart(3)} ${e.name} (${e.id})`));
}

main().catch(e => console.error(e.message));
