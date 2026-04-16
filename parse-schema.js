const fs = require('fs');
const data = JSON.parse(fs.readFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\销售订单-schema.json', 'utf-8'));
const content = data.content;

console.log('content type:', typeof content);
if (typeof content === 'object' && !Array.isArray(content)) {
  console.log('content keys:', Object.keys(content));
}

// Parse content - it's a JSON string
if (typeof content === 'string') {
  const parsed = JSON.parse(content);
  console.log('parsed type:', typeof parsed);
  if (Array.isArray(parsed)) {
    console.log('widget count:', parsed.length);
    parsed.forEach((w, i) => {
      console.log(`  [${i}] ${w.name} | type: ${w.type} | required: ${w.required}`);
    });
  } else if (typeof parsed === 'object') {
    console.log('parsed keys:', Object.keys(parsed));
    // Look for widgets
    const widgets = parsed.widgets || parsed.fields || parsed.components || [];
    if (widgets.length > 0) {
      console.log('widgets count:', widgets.length);
    }
  }
} else if (typeof content === 'object') {
  // Try recursive find
  function findWidgets(obj, depth = 0) {
    if (depth > 5) return;
    if (Array.isArray(obj)) {
      if (obj.length > 0 && obj[0].type && obj[0].name) {
        console.log(`Found ${obj.length} widgets at depth ${depth}`);
        obj.forEach((w, i) => {
          console.log(`  [${i}] ${w.name} | type: ${w.type} | required: ${w.required}`);
        });
        return;
      }
      obj.forEach(item => findWidgets(item, depth + 1));
    } else if (typeof obj === 'object' && obj !== null) {
      Object.values(obj).forEach(v => findWidgets(v, depth + 1));
    }
  }
  findWidgets(content);
}
