const fs = require('fs');

const text = fs.readFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\test-after-click.txt', 'utf8');
const lines = text.split(/\r?\n/);

console.log('Line 14 raw chars:');
const line14 = lines[13]; // 0-indexed
for (let i = 0; i < line14.length; i++) {
  console.log('  [' + i + ']="' + line14[i] + '" (code=' + line14.charCodeAt(i) + ')');
}

console.log('\nLine 17 raw chars:');
const line17 = lines[16];
for (let i = 0; i < Math.min(10, line17.length); i++) {
  console.log('  [' + i + ']="' + line17[i] + '" (code=' + line17.charCodeAt(i) + ')');
}

console.log('\nLine 18 raw chars:');
const line18 = lines[17];
for (let i = 0; i < Math.min(10, line18.length); i++) {
  console.log('  [' + i + ']="' + line18[i] + '" (code=' + line18.charCodeAt(i) + ')');
}
