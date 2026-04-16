const fs = require('fs');
let content = fs.readFileSync('/app/dist/modules/erp/erp.service.js', 'utf8');
const oldCode = `return this.prisma[model].create({
                data: noField ? { ...data, [noField]: no } : data,
            });`;
const newCode = `try {
                return await this.prisma[model].create({
                    data: noField ? { ...data, [noField]: no } : data,
                });
            } catch (e) {
                if (e.code === 'P2002') {
                    const err = new Error('该记录已存在，不能重复添加');
                    err.statusCode = 409;
                    throw err;
                }
                throw e;
            }`;
content = content.replace(oldCode, newCode);
fs.writeFileSync('/app/dist/modules/erp/erp.service.js', content);
console.log('done');
