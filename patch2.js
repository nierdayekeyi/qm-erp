const fs = require('fs');
let content = fs.readFileSync('/app/dist/modules/erp/erp.service.js', 'utf8');
const oldMap = `'往来单位': 'contactFull',
      '员工信息': 'employeeFull',
    };`;
const newMap = `'往来单位': 'contactFull',
      '员工信息': 'employeeFull',
      '执行标准管理': 'execStd',
    };`;
content = content.replace(oldMap, newMap);
fs.writeFileSync('/app/dist/modules/erp/erp.service.js', content);
console.log('done');
