const { execSync } = require('child_process');
const path = 'C:\\Program Files\\nodejs;' + process.env.PATH;

function run(cmd, timeout) {
  try {
    return execSync('npx agent-browser ' + cmd, {
      encoding: 'utf8',
      timeout: timeout || 15000,
      env: { ...process.env, PATH: path }
    }).trim();
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '');
  }
}

// Login
console.log('Filling phone...');
run('type e10 15558918886');
console.log('Filling password...');
run('type e11 liwr1045');
console.log('Clicking login...');
run('click e4');
console.log('Waiting...');
run('wait 8000');
console.log('URL:', run('get url'));
console.log('Snapshot:');
console.log(run('snapshot -i'));
