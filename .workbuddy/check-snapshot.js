const { execSync } = require('child_process');

const result = execSync('npx agent-browser snapshot -i', {
  encoding: 'utf8',
  shell: 'cmd.exe',
  env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH }
});

// 只打印包含 group 和 link 的行
const lines = result.split('\n');
lines.forEach(line => {
  if (line.includes('group "') || line.includes('link "')) {
    console.log(line.trim());
  }
});
