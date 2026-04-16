const {PrismaClient} = require("@prisma/client");
const c = new PrismaClient();
console.log("Prisma OK");
c.$disconnect();
