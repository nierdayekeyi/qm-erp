/**
 * 通过简道云 API 批量拉取「乔麦_26年夏」所有表单 schema + 数据
 * API 端点:
 *   POST https://www.jiandaoyun.com/api/v1/auth/sms/login   - 登录
 *   POST https://www.jiandaoyun.com/api/v1/app/{appId}/entry/{entryId}/data  - 获取数据
 *   GET  https://www.jiandaoyun.com/api/v1/app/{appId}/entry/{entryId}/form  - 获取表单 schema
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const APP_ID = '69b9093170ed57cfc8a431cf';
const OUT_DIR = path.join(__dirname, '.workbuddy', 'jiandaoyun-api');
const OUT_SCHEMA = path.join(OUT_DIR, 'api-schema');
const OUT_DATA = path.join(OUT_DIR, 'data');

fs.mkdirSync(OUT_SCHEMA, { recursive: true });
fs.mkdirSync(OUT_DATA, { recursive: true });

// HTTP 请求封装
function jdyRequest(method, pathname, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (data) headers['Content-Length'] = Buffer.byteLength(data);

    const opts = {
      hostname: 'www.jiandaoyun.com',
      path: pathname,
      method,
      headers,
    };

    const req = https.request(opts, res => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(raw)); }
        catch { resolve(raw); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  console.log('=== 1. 登录 ===');
  const loginRes = await jdyRequest('POST', '/api/v1/auth/sms/login', {
    phone: '15558918886',
    password: 'liwr1045',
    region: 'cn'
  });
  console.log('登录结果:', JSON.stringify(loginRes).substring(0, 200));

  if (!loginRes.data?.token) {
    console.error('登录失败！');
    process.exit(1);
  }
  const token = loginRes.data.token;

  // 保存 token
  fs.writeFileSync(path.join(OUT_DIR, 'token.json'), JSON.stringify({ token }, null, 2));

  console.log('\n=== 2. 获取应用信息 ===');
  const appRes = await jdyRequest('GET', `/api/v1/app/${APP_ID}`, null, token);
  console.log('应用名:', appRes.data?.name);

  console.log('\n=== 3. 获取所有表单/报表条目 ===');
  const entriesRes = await jdyRequest('GET', `/api/v1/app/${APP_ID}/entry`, null, token);
  const entries = entriesRes.data || [];
  console.log(`共 ${entries.length} 个条目`);
  console.log('条目列表:');
  entries.forEach((e, i) => {
    console.log(`  [${i+1}] ${e.name} (${e.type}) - id: ${e.id}`);
  });

  fs.writeFileSync(path.join(OUT_DIR, 'entries.json'), JSON.stringify(entries, null, 2));

  console.log('\n=== 4. 拉取每个条目的 schema 和数据 ===');

  for (const entry of entries) {
    const safeName = (entry.name || 'unknown').replace(/[/\\:*?"<>|]/g, '_');
    console.log(`\n处理: ${entry.name} (${entry.type})`);
    try {
      // 拉 schema
      const schemaRes = await jdyRequest('GET', `/api/v1/app/${APP_ID}/entry/${entry.id}/form`, null, token);
      if (schemaRes.data) {
        fs.writeFileSync(path.join(OUT_SCHEMA, `${safeName}.json`), JSON.stringify(schemaRes.data, null, 2));
        console.log(`  ✓ schema 已保存 (${(JSON.stringify(schemaRes.data).length / 1024).toFixed(1)}KB)`);
      }
    } catch (e) {
      console.log(`  ✗ schema 拉取失败: ${e.message}`);
    }

    // 拉前20条数据（仅 entry 类型）
    if (entry.type === 'entry') {
      try {
        const dataRes = await jdyRequest('POST', `/api/v1/app/${APP_ID}/entry/${entry.id}/data`, {
          pageSize: 20,
          pageNum: 1,
          fields: []
        }, token);
        if (dataRes.data?.entries) {
          fs.writeFileSync(path.join(OUT_DATA, `${safeName}.json`), JSON.stringify(dataRes.data.entries, null, 2));
          console.log(`  ✓ 数据 ${dataRes.data.entries.length} 条已保存`);
        }
      } catch (e) {
        console.log(`  ✗ 数据拉取失败: ${e.message}`);
      }
    }

    await new Promise(r => setTimeout(r, 300));
  }

  console.log('\n=== 完成 ===');
  console.log('Schema目录:', OUT_SCHEMA);
  console.log('数据目录:', OUT_DATA);
}

main().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
