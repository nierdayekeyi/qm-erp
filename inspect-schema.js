const fs = require('fs');
const data = JSON.parse(fs.readFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\销售订单-schema.json', 'utf-8'));
const content = data.content;

// Print first 3 items in detail
if (content.items) {
  content.items.slice(0, 5).forEach((item, i) => {
    console.log(`\n=== Item ${i} ===`);
    console.log('keys:', Object.keys(item));
    console.log('type:', item.type);
    console.log('name:', item.name);
    console.log('label:', item.label);
    console.log('required:', item.required);
    if (item.attrs) console.log('attrs keys:', Object.keys(item.attrs));
    if (item.settings) console.log('settings:', JSON.stringify(item.settings)?.substring(0, 200));
    // Print full item but limit
    const str = JSON.stringify(item);
    console.log('full (first 800 chars):', str.substring(0, 800));
  });
}

// Also check layout_fields
console.log('\n=== layout_fields ===');
if (content.layout_fields) {
  console.log('count:', Object.keys(content.layout_fields).length);
  const first5 = Object.entries(content.layout_fields).slice(0, 5);
  first5.forEach(([key, val]) => {
    console.log(`  ${key}: ${JSON.stringify(val)?.substring(0, 200)}`);
  });
}

// Check field_layout
console.log('\n=== field_layout ===');
if (content.field_layout) {
  console.log('type:', typeof content.field_layout);
  if (typeof content.field_layout === 'string') {
    console.log('preview:', content.field_layout.substring(0, 500));
  } else {
    console.log('keys:', Object.keys(content.field_layout).slice(0, 10));
  }
}
