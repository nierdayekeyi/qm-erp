const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
const keys = Object.keys(p).filter(k => 
  k.toLowerCase().includes("exec") || 
  k.toLowerCase().includes("basic") ||
  k.toLowerCase().includes("part")
);
console.log("Available models:", keys);
console.log("execStd exists:", 'execStd' in p);
console.log("basicPart exists:", 'basicPart' in p);
p.$disconnect();
