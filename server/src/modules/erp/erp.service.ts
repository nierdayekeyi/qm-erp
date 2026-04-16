import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class ErpService {
  constructor(private prisma: PrismaService) {}

  // ==================== 销售模块 ====================

  async createSalesOrder(data: any) {
    const orderNo = await this.generateNo('SO');
    return this.prisma.salesOrder.create({
      data: {
        orderNo,
        orderDate: new Date(data.orderDate),
        customerId: data.customerId,
        totalAmount: data.totalAmount || 0,
        status: 'pending',
        items: {
          create: data.items || [],
        },
      },
      include: { customer: true, items: true },
    });
  }

  async getSalesOrders(query: any = {}) {
    const { customerId, status, startDate, endDate } = query;
    return this.prisma.salesOrder.findMany({
      where: {
        ...(customerId && { customerId }),
        ...(status && { status }),
        ...(startDate && { orderDate: { gte: new Date(startDate) } }),
        ...(endDate && { orderDate: { lte: new Date(endDate) } }),
      },
      include: { customer: true, items: true },
      orderBy: { orderDate: 'desc' },
    });
  }

  // ==================== 服装销售 ====================

  async createClothingSales(data: any) {
    const salesNo = await this.generateNo('SS');
    return this.prisma.clothingSales.create({
      data: {
        salesNo,
        salesDate: new Date(data.salesDate),
        customerId: data.customerId,
        relatedOrderId: data.relatedOrderId,
        totalAmount: data.totalAmount || 0,
        receivedAmount: data.receivedAmount || 0,
        status: 'shipped',
        items: {
          create: data.items || [],
        },
      },
      include: { customer: true, items: true },
    });
  }

  async getClothingSales(query: any = {}) {
    return this.prisma.clothingSales.findMany({
      where: query,
      include: { customer: true, items: true },
      orderBy: { salesDate: 'desc' },
    });
  }

  // ==================== 退货管理 ====================

  async createReturn(data: any) {
    const returnNo = await this.generateNo('RT');
    return this.prisma.return.create({
      data: {
        returnNo,
        returnDate: new Date(data.returnDate),
        customerId: data.customerId,
        relatedSalesId: data.relatedSalesId,
        totalAmount: data.totalAmount || 0,
        reason: data.reason,
        items: { create: data.items || [] },
      },
      include: { customer: true, items: true },
    });
  }

  // ==================== 生产计划 ====================

  async createProductionPlan(data: any) {
    const planNo = await this.generateNo('PP');
    return this.prisma.productionPlan.create({
      data: {
        planNo,
        planDate: new Date(data.planDate),
        customerId: data.customerId,
        relatedOrderId: data.relatedOrderId,
        styleNo: data.styleNo,
        styleName: data.styleName,
        quantity: data.quantity || 0,
        status: 'pending',
        items: { create: data.items || [] },
      },
      include: { items: true },
    });
  }

  async getProductionPlans(query: any = {}) {
    return this.prisma.productionPlan.findMany({
      where: query,
      include: { items: true },
      orderBy: { planDate: 'desc' },
    });
  }

  // ==================== 成品入库 ====================

  async createFinishedIn(data: any) {
    const inNo = await this.generateNo('FI');
    return this.prisma.finishedIn.create({
      data: {
        inNo,
        inDate: new Date(data.inDate),
        relatedPlanId: data.relatedPlanId,
        relatedSalesId: data.relatedSalesId,
        totalQuantity: data.totalQuantity || 0,
        items: { create: data.items || [] },
      },
      include: { items: true },
    });
  }

  // ==================== 面料订货 ====================

  async createFabricOrder(data: any) {
    const orderNo = await this.generateNo('FO');
    return this.prisma.fabricOrder.create({
      data: {
        orderNo,
        orderDate: new Date(data.orderDate),
        supplierId: data.supplierId,
        fabricId: data.fabricId,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalAmount: data.quantity * data.unitPrice,
        deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : null,
        status: 'ordered',
      },
    });
  }

  async createFabricArrival(data: any) {
    const arrivalNo = await this.generateNo('FA');
    return this.prisma.fabricArrival.create({
      data: {
        arrivalNo,
        arrivalDate: new Date(data.arrivalDate),
        orderId: data.orderId,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalAmount: data.quantity * data.unitPrice,
        quality: data.quality,
      },
      include: { order: true },
    });
  }

  // ==================== 员工计件 ====================

  async createPiecework(data: any) {
    const recordNo = await this.generateNo('PW');
    return this.prisma.piecework.create({
      data: {
        recordNo,
        recordDate: new Date(data.recordDate),
        employeeId: data.employeeId,
        styleNo: data.styleNo,
        processType: data.processType,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalAmount: data.quantity * data.unitPrice,
      },
      include: { employee: true },
    });
  }

  async getEmployeePiecework(employeeId: string, startDate?: string, endDate?: string) {
    return this.prisma.piecework.findMany({
      where: {
        employeeId,
        ...(startDate && { recordDate: { gte: new Date(startDate) } }),
        ...(endDate && { recordDate: { lte: new Date(endDate) } }),
      },
      include: { employee: true },
      orderBy: { recordDate: 'desc' },
    });
  }

  // ==================== 通用CRUD（基于 GenericRecord）====================

  async getRecordsByTable(table: string, query: any = {}) {
    // 优先用 Prisma 模型查（固定表）
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    // 去掉分页参数，只留过滤条件
    const { page, pageSize, ...where } = query;
    console.log('[DEBUG] table:', table, 'model:', model, 'hasModel:', hasModel);
    if (hasModel) {
      // @ts-ignore
      return this.prisma[model].findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });
    }
    // basic_ 前缀的表映射到 genericRecord，并展开 data 字段
    if (table.startsWith('basic_')) {
      const records = await this.prisma.genericRecord.findMany({
        where: { storeName: table },
        orderBy: { createdAt: 'desc' },
      });
      return records.map(r => ({ id: r.id, ...((r.data || {}) as object), createdAt: r.createdAt, updatedAt: r.updatedAt }));
    }
    // 通用表：table 就是 storeName
    return this.prisma.genericRecord.findMany({
      where: { storeName: table },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createRecord(table: string, data: any) {
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    if (hasModel) {
      const noField = this.getNoField(table);
      const no = noField ? await this.generateNo(this.getPrefix(table)) : null;
      try {
        let recordData = noField ? { ...data, [noField]: no } : { ...data };
        // styles 表：name 设为 styleNo 的值
        if (model === 'style' && recordData.styleNo) {
          recordData.name = recordData.styleNo;
        }
        // @ts-ignore
        return await this.prisma[model].create({
          data: recordData,
        });
      } catch (e: any) {
        // 唯一约束冲突
        if (e.code === 'P2002') {
          const err = new Error('该记录已存在，不能重复添加') as any;
          err.statusCode = 409;
          throw err;
        }
        throw e;
      }
    }
    // basic_ 前缀的表
    if (table.startsWith('basic_')) {
      const recordNo = await this.generateGenericNo(table);
      const { id, createdAt, updatedAt, ...rest } = data;
      return this.prisma.genericRecord.create({
        data: {
          storeName: table,
          recordNo,
          data: rest,
        },
      });
    }
    // 通用表
    const recordNo = await this.generateGenericNo(table);
    return this.prisma.genericRecord.create({
      data: {
        storeName: table,
        recordNo,
        data: data,
      },
    });
  }

  async updateRecord(table: string, id: string, data: any) {
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    if (hasModel) {
      // @ts-ignore
      return this.prisma[model].update({ where: { id }, data });
    }
    // basic_ 前缀的表
    if (table.startsWith('basic_')) {
      const { id, createdAt, updatedAt, ...rest } = data;
      const record = await this.prisma.genericRecord.findUnique({ where: { id } });
      return this.prisma.genericRecord.update({
        where: { id },
        data: { data: rest },
      });
    }
    // 通用表
    return this.prisma.genericRecord.update({
      where: { id },
      data: { data },
    });
  }

  async deleteRecord(table: string, id: string) {
    const model = this.getModelName(table);
    const hasModel = !!this.prisma[model];
    if (hasModel) {
      // @ts-ignore
      return this.prisma[model].delete({ where: { id } });
    }
    // 通用表
    return this.prisma.genericRecord.delete({ where: { id } });
  }

  // ==================== 统计报表 ====================

  async getSalesStats(startDate?: string, endDate?: string) {
    const where: any = {};
    if (startDate || endDate) {
      where.salesDate = {};
      if (startDate) where.salesDate.gte = new Date(startDate);
      if (endDate) where.salesDate.lte = new Date(endDate);
    }

    const sales = await this.prisma.clothingSales.findMany({
      where,
      include: { items: true },
    });

    const returns = await this.prisma.return.findMany({
      where: startDate || endDate ? {
        returnDate: where.salesDate,
      } : {},
      include: { items: true },
    });

    // 计算总额
    const totalSales = sales.reduce((sum, s) => sum + Number(s.totalAmount), 0);
    const totalReturns = returns.reduce((sum, r) => sum + Number(r.totalAmount), 0);

    return {
      totalSales,
      totalReturns,
      netSales: totalSales - totalReturns,
      salesCount: sales.length,
      returnsCount: returns.length,
    };
  }

  async getReceivableStats() {
    const receivables = await this.prisma.receivable.findMany();
    const contacts = await this.prisma.contact.findMany();
    const contactMap: Record<string, string> = {};
    for (const c of contacts) {
      contactMap[c.id] = c.name;
    }

    return receivables.reduce((acc, r) => {
      const customer = contactMap[r.customerId] || '未知';
      if (!acc[customer]) acc[customer] = 0;
      acc[customer] += Number(r.balance);
      return acc;
    }, {} as Record<string, number>);
  }

  async getInventoryStats() {
    // 简化：返回入库记录统计
    const finishedIn = await this.prisma.finishedIn.findMany();
    return finishedIn.map(f => ({
      inNo: f.inNo,
      inDate: f.inDate,
      totalQuantity: f.totalQuantity,
      status: f.status,
    }));
  }

  // ==================== 辅助方法 ====================

  private async generateGenericNo(storeName: string): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = storeName.slice(0, 2); // 取前两字拼音首字母作前缀
    const existing = await this.prisma.genericRecord.findMany({
      where: {
        storeName,
        recordNo: { startsWith: `${prefix}${dateStr}` },
      },
      orderBy: { recordNo: 'desc' },
      take: 1,
    });
    const last = existing[0]?.recordNo || `${prefix}${dateStr}000`;
    const seq = parseInt(last.slice(-3), 10) + 1;
    return `${prefix}${dateStr}${String(seq).padStart(3, '0')}`;
  }

  private async generateNo(prefix: string): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const modelMap: Record<string, any> = {
      'SO': this.prisma.salesOrder,
      'SS': this.prisma.clothingSales,
      'RT': this.prisma.return,
      'PP': this.prisma.productionPlan,
      'FI': this.prisma.finishedIn,
      'FO': this.prisma.fabricOrder,
      'FA': this.prisma.fabricArrival,
      'PW': this.prisma.piecework,
      'CF': this.prisma.contactFull,
      'EF': this.prisma.employeeFull,
    };

    const model = modelMap[prefix];
    if (!model) return `${prefix}${dateStr}001`;

    const todayStart = new Date(date.toISOString().slice(0, 10));
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    const prefixMap: Record<string, string> = {
      'SO': 'orderNo', 'SS': 'salesNo', 'RT': 'returnNo',
      'PP': 'planNo', 'FI': 'inNo', 'FO': 'orderNo',
      'FA': 'arrivalNo', 'PW': 'recordNo',
      'CF': 'recordNo', 'EF': 'recordNo',
    };
    const noField = prefixMap[prefix] || 'recordNo';

    const records = await model.findMany({
      where: { [noField]: { startsWith: `${prefix}${dateStr}` } },
      orderBy: { [noField]: 'desc' },
      take: 1,
    });

    const lastNo = records[0]?.[noField] || `${prefix}${dateStr}000`;
    const seq = parseInt(lastNo.slice(-3), 10) + 1;

    return `${prefix}${dateStr}${String(seq).padStart(3, '0')}`;
  }

  private getModelName(table: string): string {
    // 英文名 -> Prisma 模型名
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
      // 英文表名 -> Prisma 模型名
      'exec_stds': 'execStd',
      'basic_colors': 'basicColor',
      'basic_composition': 'basicComposition',
      'basic_safety_category': 'basicSafetyCategory',
      'basic_style_type': 'basicStyleType',
      'basic_part': 'basicPart',
      'styles': 'style',
      'unit_names': 'unitName',
      '部位管理': 'basicPart',
      // 中文名 -> Prisma 模型名
      '单位名称': 'unitName',
      '往来单位': 'contactFull',
      '员工信息': 'employeeFull',
      '执行标准管理': 'execStd',
    };
    return map[table] || table;
  }

  private getNoField(table: string): string | null {
    const map: Record<string, string> = {
      'salesOrder': 'orderNo',
      'clothingSales': 'salesNo',
      'return': 'returnNo',
      'productionPlan': 'planNo',
      'finishedIn': 'inNo',
      'fabricOrder': 'orderNo',
      'fabricArrival': 'arrivalNo',
      'accessoriesOrder': 'orderNo',
      'accessoriesArrival': 'arrivalNo',
      'receivable': 'recordNo',
      'payable': 'recordNo',
      'piecework': 'recordNo',
      'advance': 'recordNo',
      'salary': 'recordNo',
      // 中文名
      '往来单位': 'recordNo',
      '员工信息': 'recordNo',
    };
    return map[table] || null;
  }

  private getPrefix(table: string): string {
    const map: Record<string, string> = {
      'salesOrder': 'SO',
      'clothingSales': 'SS',
      'return': 'RT',
      'productionPlan': 'PP',
      'finishedIn': 'FI',
      'fabricOrder': 'FO',
      'fabricArrival': 'FA',
      'accessoriesOrder': 'AO',
      'accessoriesArrival': 'AA',
      'piecework': 'PW',
      'advance': 'AD',
      'salary': 'SA',
      // 中文名
      '往来单位': 'CF',
      '员工信息': 'EF',
    };
    return map[table] || 'REC';
  }
}
