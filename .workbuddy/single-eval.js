const { execSync } = require('child_process');
const fs = require('fs');

const jsCode = fs.readFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\eval-groups.js', 'utf8');
const b64 = Buffer.from(jsCode).toString('base64');

const result = execSync('npx agent-browser eval -b "' + b64 + '"', {
  encoding: 'utf8',
  shell: 'cmd.exe',
  env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
});
console.log(result.trim());
