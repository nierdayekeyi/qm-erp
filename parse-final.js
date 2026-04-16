const fs = require('fs');
const path = require('path');

const schemaPath = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\销售订单-schema.json';
const data = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
const content = data.content;

const fields = [];
const subforms = [];

function extractFields(items) {
  if (!Array.isArray(items)) return;
  
  items.forEach((item, index) => {
    if (!item.widget) return;
    const w = item.widget;
    const label = item.label || '';
    const type = w.type || '';
    const name = w.widgetName || '';
    const visible = w.visible !== false; // default true
    const required = !w.allowBlank;
    const alias = w.alias || '';
    const description = item.description || '';
    const lineWidth = item.lineWidth || 6; // col span (out of 12)
    
    // Check for subform
    if (type === 'subform' && w.sub_fields) {
      const subFields = [];
      w.sub_fields.forEach(sub => {
        if (sub.widget) {
          subFields.push({
            label: sub.label || '',
            type: sub.widget.type || '',
            name: sub.widget.widgetName || '',
            visible: sub.widget.visible !== false,
            required: !sub.widget.allowBlank,
            alias: sub.widget.alias || ''
          });
        }
      });
      subforms.push({
        label: label,
        type: type,
        name: name,
        visible: visible,
        required: required,
        subFields: subFields
      });
      return;
    }
    
    fields.push({
      index: fields.length,
      label: label,
      type: type,
      name: name,
      visible: visible,
      required: required,
      alias: alias,
      description: description,
      lineWidth: lineWidth,
      hasSubform: type === 'subform'
    });
  });
}

extractFields(content.items);

// Filter to only visible fields (hide internal/hidden fields)
const visibleFields = fields.filter(f => f.visible);
const hiddenFields = fields.filter(f => !f.visible);

console.log(`\n=== ${data.name} ===`);
console.log(`Total fields: ${fields.length}, Visible: ${visibleFields.length}, Hidden: ${hiddenFields.length}`);
console.log(`Subforms: ${subforms.length}`);

console.log('\n--- Visible Fields ---');
visibleFields.forEach(f => {
  const req = f.required ? '*' : ' ';
  const alias = f.alias ? ` (${f.alias})` : '';
  console.log(`  ${req} ${f.label}${alias} [${f.type}]`);
});

if (subforms.length > 0) {
  console.log('\n--- Subforms ---');
  subforms.forEach(sf => {
    console.log(`\n  Subform: ${sf.label} (${sf.subFields.length} fields)`);
    sf.subFields.forEach(sf2 => {
      const req = sf2.required ? '*' : ' ';
      console.log(`    ${req} ${sf2.label} [${sf2.type}]`);
    });
  });
}

// Save
const outDir = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\parsed';
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, `${data.name}.json`), JSON.stringify({
  form: data.name,
  formId: data.entryId,
  fields: visibleFields,
  hiddenFields: hiddenFields,
  subforms: subforms,
  totalFields: fields.length
}, null, 2));

console.log(`\nSaved to ${outDir}\\${data.name}.json`);
