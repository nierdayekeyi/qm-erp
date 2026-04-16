import re

with open('/app/dist/modules/erp/erp.service.js', 'r') as f:
    content = f.read()

# Fix getClothingSales - move the destructuring line to the right place
content = content.replace(
    'async getClothingSales(query = {}) {\n        return this.prisma.clothingSales.findMany({\n            const { page, pageSize, ...where } = query;',
    'async getClothingSales(query = {}) {\n        const { page, pageSize, ...where } = query;\n        return this.prisma.clothingSales.findMany({'
)

# Fix broken findMany inside createFinishedIn and similar
# Remove stray destructuring lines inside findMany calls
broken_patterns = [
    '            const { page, pageSize, ...where } = query;\n            include: { items: true },',
    "            const { page, pageSize, ...where } = query;\n            orderBy: { planDate: 'desc' },",
]

for pat in broken_patterns:
    content = content.replace(pat, pat.split('\n')[-1])

with open('/app/dist/modules/erp/erp.service.js', 'w') as f:
    f.write(content)

print('Done')
