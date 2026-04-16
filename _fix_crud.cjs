const fs = require('fs');
const path = require('path');

const PAGES_DIR = path.join(__dirname, 'app', 'src', 'pages');

function parseFields(body) {
  // Remove the outer [] and trailing comma
  body = body.trim().replace(/,\s*$/, '');
  if (body.startsWith('[')) body = body.slice(1);
  if (body.endsWith(']')) body = body.slice(0, -1);

  // Split by '},' but keep track of nested brackets
  const items = [];
  let depth = 0;
  let buf = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    buf += ch;
    if (depth === 0 && ch === '}') {
      items.push(buf.trim());
      buf = '';
    }
  }

  return items.map(item => {
    const keyMatch = item.match(/key:\s*['"](\w+)['"]/);
    const labelMatch = item.match(/label:\s*['"]([^'"]*)['"]/);
    const typeMatch = item.match(/type:\s*['"](\w+)['"]/);
    const sortableMatch = item.match(/sortable:\s*(true|false)/);
    const requiredMatch = item.match(/required:\s*(true|false)/);
    const readOnlyMatch = item.match(/readOnly:\s*(true|false)/);
    const fullRowMatch = item.match(/fullRow:\s*(true|false)/);
    const optsMatch = item.match(/options:\s*\[([\s\S]*?)\]\s*,?\s*$/);

    if (!keyMatch || !labelMatch) return null;

    const key = keyMatch[1];
    const label = labelMatch[1];
    const ftype = typeMatch ? typeMatch[1] : 'text';
    const sortable = sortableMatch && sortableMatch[1] === 'true' ? 'true' : 'false';

    // Column
    const col = `    { key: '${key}', label: '${label}', sortable: ${sortable} },`;

    // FormField
    const ffParts = [];
    ffParts.push(`      key: '${key}',`);
    ffParts.push(`      label: '${label}',`);
    if (ftype !== 'text') ffParts.push(`      type: '${ftype}',`);
    if (requiredMatch && requiredMatch[1] === 'true') ffParts.push('      required: true,');
    if (readOnlyMatch && readOnlyMatch[1] === 'true') ffParts.push('      readOnly: true,');
    if (fullRowMatch && fullRowMatch[1] === 'true') ffParts.push('      fullRow: true,');

    if (optsMatch) {
      const optText = optsMatch[1];
      const optEntries = [];
      const optRegex = /\{\s*label:\s*['"]([^'"]+)['"]\s*,\s*value:\s*['"]([^'"]+)['"]\s*\}/g;
      let m;
      while ((m = optRegex.exec(optText)) !== null) {
        optEntries.push(`        { value: '${m[2]}', label: '${m[1]}' }`);
      }
      if (optEntries.length > 0) {
        ffParts.push('      options: [');
        ffParts.push(optEntries.join(',\n'));
        ffParts.push('      ],');
      }
    }

    const ff = '    {\n' + ffParts.join('\n') + '\n    },';
    return { col, ff };
  }).filter(Boolean);
}

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Only process old-style files
  const returnMatch = content.match(/return\s+<CrudPage\s+title="([^"]+)"\s+storeName="([^"]+)"\s+fields=\{(\w+)\}/);
  if (!returnMatch) return false;

  const title = returnMatch[1];
  const storeName = returnMatch[2];
  const fieldsVar = returnMatch[3];

  // Find extra attributes after fields={...}
  const returnEnd = returnMatch.index + returnMatch[0].length;
  const semi = content.indexOf(';', returnEnd);
  const extra = content.slice(returnEnd, semi).trim();

  let showExport = true;
  if (/canAdd=\{false\}.*canEdit=\{false\}.*canDelete=\{false\}/s.test(extra)) {
    showExport = false;
  }
  const dskMatch = extra.match(/defaultSortKey="([^"]+)"/);
  const defaultSortKey = dskMatch ? dskMatch[1] : null;

  // Find fields variable definition
  const varMatch = content.match(new RegExp(`const\\s+${fieldsVar}\\s*[:\\s\\w\\[\\]]*=\\s*\\[(.*)\\]\\s*;`, 's'));
  if (!varMatch) return false;

  const fieldsBody = varMatch[1];
  const parsed = parseFields(fieldsBody);

  const colLines = parsed.map(p => p.col);
  const ffLines = parsed.map(p => p.ff);

  const configLines = [
    `  title: '${title}',`,
    `  tableName: '${storeName}',`,
    '  columns: [',
    ...colLines,
    '  ],',
    '  formFields: [',
    ...ffLines,
    '  ],',
  ];
  if (!showExport) configLines.push('  showExport: false,');
  if (defaultSortKey) configLines.push(`  defaultSortKey: "${defaultSortKey}",`);

  const newCode = `import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
${configLines.join('\n')}
};

export default function Page() {
  return <CrudPage config={config} />;
}`;

  fs.writeFileSync(filePath, newCode, 'utf8');
  return true;
}

let fixed = 0;
let errors = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.tsx')) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes('<CrudPage title=') && content.includes('storeName=') && content.includes('fields={')) {
        const rel = full.replace(PAGES_DIR, '').replace(/\\/g, '/');
        const ok = fixFile(full);
        if (ok) {
          fixed++;
        } else {
          errors.push(`[ERROR] ${rel}`);
        }
      }
    }
  }
}

walk(PAGES_DIR);
console.log(`Fixed: ${fixed} files`);
errors.forEach(e => console.log(e));
