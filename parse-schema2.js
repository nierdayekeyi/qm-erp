const fs = require('fs');
const data = JSON.parse(fs.readFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\销售订单-schema.json', 'utf-8'));
const content = data.content;

console.log('=== Form:', data.name, '===');
console.log('content.items count:', content.items?.length);

if (content.items && Array.isArray(content.items)) {
  const fields = [];
  
  function extractFields(items, parent = '') {
    items.forEach(item => {
      const isSubform = item.type === 'subform' || item.type === 'sub_form';
      const name = item.name || '';
      const label = item.label || item.title || name;
      const type = item.type || '';
      const required = item.required === true || item.is_required === true;
      
      if (name && !name.startsWith('_widget_') && type) {
        fields.push({
          name: name,
          label: label,
          type: type,
          required: required,
          parent: parent,
          hasSubform: isSubform
        });
      }
      
      if (isSubform && item.sub_fields) {
        extractFields(item.sub_fields, name);
      }
      if (item.items) {
        extractFields(item.items, parent || name);
      }
    });
  }
  
  extractFields(content.items);
  
  console.log('\n=== Fields ===');
  fields.forEach((f, i) => {
    const req = f.required ? '*' : ' ';
    const parent = f.parent ? ` (sub: ${f.parent})` : '';
    console.log(`  ${req} ${f.label || f.name} [${f.type}]${parent}`);
  });
  
  // Save clean field list
  fs.writeFileSync(
    'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\销售订单-fields.json',
    JSON.stringify(fields, null, 2)
  );
  console.log(`\nSaved ${fields.length} fields to 销售订单-fields.json`);
}
