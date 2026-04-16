#!/usr/bin/env python3
import re

# ==================== Update erp.service.ts ====================
with open('/opt/erp/server/src/modules/erp/erp.service.ts', 'r') as f:
    content = f.read()

# 1. Add generateGenericNo before generateNo
gen_no_new = '''  private async generateGenericNo(storeName: string): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = storeName.slice(0, 2);
    const existing = await this.prisma.genericRecord.findMany({
      where: { storeName, recordNo: { startsWith: prefix + dateStr } },
      orderBy: { recordNo: 'desc' }, take: 1,
    });
    const last = existing[0]?.recordNo || prefix + dateStr + '000';
    const seq = parseInt(last.slice(-3), 10) + 1;
    return prefix + dateStr + String(seq).padStart(3, '0');
  }

  private async generateNo(prefix: string): Promise<string> {'''

content = content.replace('  private async generateNo(prefix: string): Promise<string> {', gen_no_new)

# 2. Update getRecordsByTable
old_grt = '''  async getRecordsByTable(table: string, query: any = {}) {
    const model = this.getModelName(table);
    // @ts-ignore
    return this.prisma[model].findMany({
      where: query,
      orderBy: { createdAt: 'desc' },
    });
  }'''

new_grt = '''  async getRecordsByTable(table: string, query: any = {}) {
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    if (hasModel) {
      // @ts-ignore
      return this.prisma[model].findMany({ where: query, orderBy: { createdAt: 'desc' } });
    }
    return this.prisma.genericRecord.findMany({
      where: { storeName: table },
      orderBy: { createdAt: 'desc' },
    });
  }'''

content = content.replace(old_grt, new_grt)

# 3. Update createRecord
old_cr = '''  async createRecord(table: string, data: any) {
    const model = this.getModelName(table);
    const noField = this.getNoField(table);
    const no = noField ? await this.generateNo(this.getPrefix(table)) : null;

    // @ts-ignore
    return this.prisma[model].create({
      data: noField ? { ...data, [noField]: no } : data,
    });
  }'''

new_cr = '''  async createRecord(table: string, data: any) {
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    if (hasModel) {
      const noField = this.getNoField(table);
      const no = noField ? await this.generateNo(this.getPrefix(table)) : null;
      // @ts-ignore
      return this.prisma[model].create({ data: noField ? { ...data, [noField]: no } : data });
    }
    const recordNo = await this.generateGenericNo(table);
    return this.prisma.genericRecord.create({ data: { storeName: table, recordNo, data } });
  }'''

content = content.replace(old_cr, new_cr)

# 4. Update updateRecord
old_ur = '''  async updateRecord(table: string, id: string, data: any) {
    const model = this.getModelName(table);
    // @ts-ignore
    return this.prisma[model].update({
      where: { id },
      data,
    });
  }'''

new_ur = '''  async updateRecord(table: string, id: string, data: any) {
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    if (hasModel) {
      // @ts-ignore
      return this.prisma[model].update({ where: { id }, data });
    }
    return this.prisma.genericRecord.update({ where: { id }, data: { data } });
  }'''

content = content.replace(old_ur, new_ur)

# 5. Update deleteRecord
old_dr = '''  async deleteRecord(table: string, id: string) {
    const model = this.getModelName(table);
    // @ts-ignore
    return this.prisma[model].delete({ where: { id } });
  }'''

new_dr = '''  async deleteRecord(table: string, id: string) {
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    if (hasModel) {
      // @ts-ignore
      return this.prisma[model].delete({ where: { id } });
    }
    return this.prisma.genericRecord.delete({ where: { id } });
  }'''

content = content.replace(old_dr, new_dr)

# 6. Update getModelName
old_gmn = '''  private getModelName(table: string): string {
    const map: Record<string, string> = {
      'contact': 'contact',
      'employee': 'employee',
      'employeeGroup': 'employeeGroup',
      'style': 'style',
      'fabric': 'fabric',
      'accessories': 'accessories',
      'salesOrder': 'salesOrder',
      'clothingSales': 'clothingSales',
      'return': 'return',
      'productionPlan': 'productionPlan',
      'cuttingRecord': 'cuttingRecord',
      'finishedIn': 'finishedIn',
      'fabricOrder': 'fabricOrder',
      'fabricArrival': 'fabricArrival',
      'accessoriesOrder': 'accessoriesOrder',
      'accessoriesArrival': 'accessoriesArrival',
      'receivable': 'receivable',
      'payable': 'payable',
      'piecework': 'piecework',
      'advance': 'advance',
      'salary': 'salary',
    };
    return map[table] || table;
  }'''

new_gmn = '''  private getModelName(table: string): string {
    const map: Record<string, string> = {
      'contact': 'contact',
      'employee': 'employee',
      'employeeGroup': 'employeeGroup',
      'style': 'style',
      'fabric': 'fabric',
      'accessories': 'accessories',
      'salesOrder': 'salesOrder',
      'clothingSales': 'clothingSales',
      'return': 'return',
      'productionPlan': 'productionPlan',
      'cuttingRecord': 'cuttingRecord',
      'finishedIn': 'finishedIn',
      'fabricOrder': 'fabricOrder',
      'fabricArrival': 'fabricArrival',
      'accessoriesOrder': 'accessoriesOrder',
      'accessoriesArrival': 'accessoriesArrival',
      'receivable': 'receivable',
      'payable': 'payable',
      'piecework': 'piecework',
      'advance': 'advance',
      'salary': 'salary',
      // Chinese store names -> Prisma model
      '单位名称': 'unitName',
      '往来单位': 'contactFull',
      '员工信息': 'employeeFull',
      '品牌管理': 'genericRecord',
      '颜色管理': 'genericRecord',
      '成分管理': 'genericRecord',
      '服装销售': 'genericRecord',
      '销售订单': 'genericRecord',
      '退货管理': 'genericRecord',
    };
    return map[table] || table;
  }'''

content = content.replace(old_gmn, new_gmn)

with open('/opt/erp/server/src/modules/erp/erp.service.ts', 'w') as f:
    f.write(content)

print('erp.service.ts updated OK')
