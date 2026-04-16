const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

// 模拟 getModelName
const getModelName = (table) => {
  const map = {
    'exec_stds': 'execStd',
    '执行标准管理': 'execStd',
    '部位管理': 'basicPart',
  };
  return map[table] || table;
};

const table = 'exec_stds';
const model = getModelName(table);
const hasModel = !!p[model];

console.log("table:", table);
console.log("model:", model);
console.log("hasModel:", hasModel);
console.log("p[model]:", p[model]);

// 直接查询
if (hasModel) {
  p[model].findMany().then(data => {
    console.log("Prisma result:", JSON.stringify(data).slice(0, 200));
    p.$disconnect();
  });
} else {
  console.log("走 genericRecord 路径");
  p.genericRecord.findMany({ where: { storeName: table } }).then(data => {
    console.log("genericRecord result:", JSON.stringify(data).slice(0, 200));
    p.$disconnect();
  });
}
