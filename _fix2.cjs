const fs = require('fs');
const path = require('path');

const PAGES_DIR = path.join(__dirname, 'app', 'src', 'pages');

function parseField(item) {
  const keyMatch = item.match(/key:\s*['"](\w+)['"]/);
  const labelMatch = item.match(/label:\s*['"]([^'"]*)['"]/);
  const typeMatch = item.match(/type:\s*['"](\w+)['"]/);
  const requiredMatch = item.match(/required:\s*(true|false)/);
  const readOnlyMatch = item.match(/readOnly:\s*(true|false)/);
  const fullRowMatch = item.match(/fullRow:\s*(true|false)/);
  const optsMatch = item.match(/options:\s*\[([\s\S]*?)\]\s*,?\s*$/);

  if (!keyMatch || !labelMatch) return null;

  const key = keyMatch[1];
  const label = labelMatch[1];
  const ftype = typeMatch ? typeMatch[1] : 'text';

  const col = `    { key: '${key}', label: '${label}', sortable: false },`;

  const ffLines = [];
  ffLines.push(`    { key: '${key}', label: '${label}',`);
  if (ftype !== 'text') ffLines.push(`    type: '${ftype}',`);
  if (requiredMatch && requiredMatch[1] === 'true') ffLines.push(`    required: true,`);
  if (readOnlyMatch && readOnlyMatch[1] === 'true') ffLines.push(`    readOnly: true,`);
  if (fullRowMatch && fullRowMatch[1] === 'true') ffLines.push(`    fullRow: true,`);

  if (optsMatch) {
    const optText = optsMatch[1];
    const optEntries = [];
    const optRegex = /\{\s*label:\s*['"]([^'"]+)['"]\s*,\s*value:\s*['"]([^'"]+)['"]\s*\}/g;
    let m;
    while ((m = optRegex.exec(optText)) !== null) {
      optEntries.push(`      { value: '${m[2]}', label: '${m[1]}' }`);
    }
    if (optEntries.length > 0) {
      ffLines.push(`    options: [`);
      optEntries.forEach(e => ffLines.push(e));
      ffLines.push(`    ],`);
    }
  }

  ffLines.push(`    },`);
  return { col, ff: ffLines.join('\n') };
}

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  const returnMatch = content.match(/return\s+<CrudPage\s+title="([^"]+)"\s+storeName="([^"]+)"\s+fields=\{(\w+)\}/);
  if (!returnMatch) return false;

  const title = returnMatch[1];
  const storeName = returnMatch[2];
  const fieldsVar = returnMatch[3];

  const returnEnd = returnMatch.index + returnMatch[0].length;
  const semi = content.indexOf(';', returnEnd);
  const extra = content.slice(returnEnd, semi).trim();

  let showExport = true;
  if (/canAdd=\{false\}.*canEdit=\{false\}.*canDelete=\{false\}/s.test(extra)) {
    showExport = false;
  }
  const dskMatch = extra.match(/defaultSortKey="([^"]+)"/);
  const defaultSortKey = dskMatch ? dskMatch[1] : null;

  // Find fields array - match const varName[...] = 
  const varPattern = new RegExp(`const\\s+${fieldsVar}\\s*[:\\s\\w\\[\\]]*=\\s*\\[([\\s\\S]*)\\]\\s*;`);
  const varMatch = content.match(varPattern);
  if (!varMatch) return false;

  const fieldsBody = varMatch[1];

  // Split fields by '},' (accounting for nested arrays)
  const rawItems = fieldsBody.split('},');
  const items = [];
  for (let i = 0; i < rawItems.length; i++) {
    let item = rawItems[i].trim();
    // Remove leading '{' if present
    if (item.startsWith('{')) item = item.slice(1);
    // Remove trailing '}' if present (for last item)
    if (item.endsWith('}')) item = item.slice(0, -1);
    if (item.trim()) items.push(item.trim());
  }

  const colLines = [];
  const ffLinesAll = [];
  for (const item of items) {
    const parsed = parseField(item);
    if (parsed) {
      colLines.push(parsed.col);
      ffLinesAll.push(parsed.ff);
    }
  }

  const configLines = [
    `  title: '${title}',`,
    `  tableName: '${storeName}',`,
    '  columns: [',
    ...colLines,
    '  ],',
    '  formFields: [',
    ...ffLinesAll,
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
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.tsx')) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes('<CrudPage title=') && content.includes('storeName=') && content.includes('fields={')) {
        const rel = full.replace(PAGES_DIR, '').replace(/\\/g, '/');
        try {
          const ok = fixFile(full);
          if (ok) {
            fixed++;
          } else {
            errors.push(`[SKIP] ${rel}`);
          }
        } catch(e) {
          errors.push(`[ERROR] ${rel}: ${e.message}`);
        }
      }
    }
  }
}

walk(PAGES_DIR);
console.log('Fixed: ' + fixed);
errors.forEach(e => console.log(e));
