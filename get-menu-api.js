/**
 * 拉取简道云应用菜单 API
 */
const https = require('https');
const fs = require('fs');

const APP_ID = '69b9093170ed57cfc8a431cf';
const tokenFile = '.workbuddy/jiandaoyun-screenshots/cookie-token.txt';
const outFile = '.workbuddy/jiandaoyun-screenshots/menu-api-response.json';

let token = '';
if (fs.existsSync(tokenFile)) {
  token = fs.readFileSync(tokenFile, 'utf8').trim();
  console.log('token found:', token.substring(0, 30) + '...');
}

const url = `https://www.jiandaoyun.com/_/app/${APP_ID}/menu`;
const headers = {
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'zh-CN,zh;q=0.9',
  'Referer': `https://www.jiandaoyun.com/dashboard#/app/${APP_ID}`,
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
};
if (token) {
  headers['Cookie'] = `auth_token=${encodeURIComponent(token)}`;
}

console.log('请求:', url);

const req = https.get(url, { headers }, res => {
  console.log('状态码:', res.statusCode);
  let raw = '';
  res.on('data', c => raw += c);
  res.on('end', () => {
    console.log('响应长度:', raw.length);
    console.log('响应预览:', raw.substring(0, 2000));
    fs.writeFileSync(outFile, raw);
  });
});
req.on('error', e => console.log('请求错误:', e.message));
