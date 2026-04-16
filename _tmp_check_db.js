const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const results = await prisma.$queryRaw`SELECT "storeName", COUNT(*) as cnt FROM "generic_records" GROUP BY "storeName" ORDER BY cnt DESC LIMIT 30`;
  results.forEach(r => console.log(r.storeName + ': ' + r.cnt));
  await prisma.$disconnect();
}
main();
