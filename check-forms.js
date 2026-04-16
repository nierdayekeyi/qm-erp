const d = require('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\all-form-structures.json');
const keys = Object.keys(d);
console.log('Total forms:', keys.length);
let ok = 0, err = 0, rate = 0;
keys.forEach(k => {
  const v = d[k];
  if (v.error === 'Rate limited') rate++;
  else if (v.error) err++;
  else ok++;
});
console.log('OK:', ok, 'Errors:', err, 'Rate limited:', rate);
console.log('---');
keys.forEach(k => {
  const v = d[k];
  const status = v.error || 'OK';
  console.log(k + ':', status, '(text:' + (v.rawText?.length || 0) + ')');
});
