const fs = require('fs');
const path = require('path');

const PAGES_DIR = path.join(__dirname, 'app', 'src', 'pages');

// Find all files that have formFields with broken syntax
// Broken pattern: formFields starts, then each field has the } on wrong line
function fixFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  
  // Check if this is a converted file with potentially broken formFields
  // It should have: import CrudPage, { CrudConfig } and config={config}
  if (!content.includes('CrudConfig') || !content.includes('config={config}')) return false;
  
  // Extract title and tableName from config
  const titleMatch = content.match(/title:\s*'([^']+)'/);
  const tableMatch = content.match(/tableName:\s*'([^']+)'/);
  if (!titleMatch || !tableMatch) return false;
  const title = titleMatch[1];
  const tableName = tableMatch[1];
  
  // Find columns section
  const colMatch = content.match(/columns:\s*\[([\s\S]*?)\]\s*,\s*formFields/s);
  if (!colMatch) return false;
  
  // Parse columns
  const colText = colMatch[1];
  const colItems = [];
  const colRegex = /\{\s*key:\s*'([^']+)',\s*label:\s*'([^']+)',\s*sortable:\s*(true|false)\s*\}/g;
  let m;
  while ((m = colRegex.exec(colText)) !== null) {
    colItems.push(`    { key: '${m[1]}', label: '${m[2]}', sortable: ${m[3]} },`);
  }
  
  if (colItems.length === 0) return false;
  
  // Find formFields section - this is the broken part
  // The broken pattern has fields like:
  //     { key: 'x', label: 'y'
  //     required: true,
  //   },
  // We need to find all such blocks
  
  const ffStartIdx = content.indexOf('formFields: [');
  if (ffStartIdx === -1) return false;
  
  const ffSectionStart = content.indexOf('\n', ffStartIdx) + 1;
  // Find the closing '  ],' of formFields
  let ffSectionEnd = content.indexOf('\n  ],', ffSectionStart);
  if (ffSectionEnd === -1) return false;
  ffSectionEnd += '\n  ],'.length;
  
  const ffSection = content.slice(ffSectionStart, ffSectionEnd);
  
  // Extract each formField - they start with '    {' (4 spaces then brace)
  // And each field ends at the matching depth-0 }
  const fieldBlocks = [];
  let depth = 0;
  let buf = '';
  let inFf = false;
  
  for (let i = 0; i < ffSection.length; i++) {
    const ch = ffSection[i];
    if (ch === '{') {
      depth++;
      if (depth === 1) inFf = true;
    } else if (ch === '}') {
      depth--;
      buf += ch;
      if (depth === 0 && inFf) {
        fieldBlocks.push(buf.trim());
        buf = '';
        inFf = false;
      }
      continue;
    }
    if (depth > 0) buf += ch;
  }
  
  // Parse each field block
  const ffItems = [];
  for (const block of fieldBlocks) {
    const keyMatch = block.match(/key:\s*'([^']+)'/);
    const labelMatch = block.match(/label:\s*'([^']+)'/);
    const typeMatch = block.match(/type:\s*'([^']+)'/);
    const requiredMatch = block.match(/required:\s*(true|false)/);
    const readOnlyMatch = block.match(/readOnly:\s*(true|false)/);
    const fullRowMatch = block.match(/fullRow:\s*(true|false)/);
    const optsMatch = block.match(/options:\s*\[\s*([\s\S]*?)\s*\]/);
    
    if (!keyMatch || !labelMatch) continue;
    
    const lines = [];
    lines.push(`    { key: '${keyMatch[1]}', label: '${labelMatch[1]}',`);
    if (typeMatch && typeMatch[1] !== 'text') lines.push(`    type: '${typeMatch[1]}',`);
    if (requiredMatch && requiredMatch[1] === 'true') lines.push(`    required: true,`);
    if (readOnlyMatch && readOnlyMatch[1] === 'true') lines.push(`    readOnly: true,`);
    if (fullRowMatch && fullRowMatch[1] === 'true') lines.push(`    fullRow: true,`);
    
    if (optsMatch) {
      const optText = optsMatch[1];
      const optRegex = /\{\s*label:\s*'([^']+)',\s*value:\s*'([^']+)'\s*\}/g;
      const opts = [];
      let om;
      while ((om = optRegex.exec(optText)) !== null) {
        opts.push(`      { value: '${om[2]}', label: '${om[1]}' },`);
      }
      if (opts.length > 0) {
        lines.push(`    options: [`);
        opts.forEach(o => lines.push(o));
        lines.push(`    ],`);
      }
    }
    
    lines.push(`    },`);
    ffItems.push(lines.join('\n'));
  }
  
  if (ffItems.length === 0) return false;
  
  // Determine showExport and defaultSortKey
  const showExport = !content.includes('showExport: false');
  const dskMatch = content.match(/defaultSortKey:\s*"([^"]+)"/);
  const defaultSortKey = dskMatch ? dskMatch[1] : null;
  
  // Build new content
  const configLines = [
    `  title: '${title}',`,
    `  tableName: '${tableName}',`,
    '  columns: [',
    ...colItems,
    '  ],',
    '  formFields: [',
    ...ffItems,
    '  ],',
  ];
  if (!showExport) configLines.push('  showExport: false,');
  if (defaultSortKey) configLines.push(`  defaultSortKey: "${defaultSortKey}",`);
  
  const newContent = `import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
${configLines.join('\n')}
};

export default function Page() {
  return <CrudPage config={config} />;
}`;

  fs.writeFileSync(filePath, newContent, 'utf8');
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
      const rel = full.replace(PAGES_DIR, '').replace(/\\/g, '/');
      try {
        const ok = fixFile(full);
        if (ok) {
          fixed++;
        }
      } catch(e) {
        errors.push(`[ERROR] ${rel}: ${e.message}`);
      }
    }
  }
}

walk(PAGES_DIR);
console.log('Fixed: ' + fixed);
errors.forEach(e => console.log(e));
