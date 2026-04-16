const fs = require('fs');
// Read as binary to check for weird bytes
const b = fs.readFileSync('prisma/schema.prisma');
let line = 1, col = 0;
for (let i = 0; i < b.length; i++) {
  const byte = b[i];
  col++;
  if (byte === 0x0A) { line++; col = 0; }
  // Check for control characters except tab (0x09), CR (0x0D), LF (0x0A)
  if (byte < 0x09 || (byte > 0x0A && byte < 0x20) || byte === 0x7F) {
    if (byte !== 0x0D) {
      console.log(`Line ${line}, col ${col}: byte 0x${byte.toString(16)}`);
    }
  }
}
console.log('Total bytes:', b.length, 'File OK');
