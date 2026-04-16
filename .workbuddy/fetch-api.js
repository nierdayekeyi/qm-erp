const https = require('https');
const { execSync } = require('child_process');

// Parse cookies from agent-browser output
const rawCookies = `fx-lang=zh_cn; sajssdk_2015_cross_new_user=1; _csrf=s%3A46SY9Woa-bMygqPcUjbBj8aW.MKzuSjwM%2FKjexaR%2Bkr7p5%2Bpb8zfua2deVIAmerpBbwE; auth_token=s%3A.9uztgExtmqUJXHCi00hv9SGq6eVYSvH%2BxQSwrox1Yls; JDY_SID=s%3AL0AT5IsNE6Tv-6NSXqyEh6J6VPgMwMAK.6gfVLuF2mbtv8JfZDRX5iDnl9R1MBqyXcHwr3kd%2Bwzo`;

const APP_ID = '5af3c8197c03da518c20e056';
const CORP_ID = '5af3ae516839cf39dac3504d';

function fetchJSON(url, cookies) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'Cookie': cookies,
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.jiandaoyun.com/dashboard'
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function main() {
  // Try to get entry tree for the app
  const urls = [
    `https://www.jiandaoyun.com/api/v2/app/${APP_ID}/entry/tree`,
    `https://www.jiandaoyun.com/api/app/${APP_ID}/entry/tree`,
    `https://www.jiandaoyun.com/api/v1/app/${APP_ID}/entries`,
    `https://www.jiandaoyun.com/gateway/app/${APP_ID}/entry/tree`,
  ];

  for (const url of urls) {
    console.log('\nTrying:', url);
    try {
      const data = await fetchJSON(url, rawCookies);
      console.log(JSON.stringify(data, null, 2).substring(0, 3000));
    } catch(e) {
      console.log('Error:', e.message);
    }
  }
}

main();
