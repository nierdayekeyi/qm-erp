const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.genericRecord.findMany().then(r => {
  console.log('count:', r.length);
  p.$disconnect();
}).catch(e => console.error('err:', e.message));
