const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function test() {
  try {
    const result = await p.genericRecord.findMany({
      where: { storeName: '往来单位' },
      orderBy: { createdAt: 'desc' },
    });
    console.log('count:', result.length);
    console.log(JSON.stringify(result.slice(0,1), null, 2));
  } catch(e) {
    console.error('error:', e.message);
  } finally {
    await p.$disconnect();
  }
}
test();
