"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErpService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ErpService = class ErpService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createSalesOrder(data) {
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
    async getSalesOrders(query = {}) {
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
    async createClothingSales(data) {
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
    async getClothingSales(query = {}) {
        return this.prisma.clothingSales.findMany({
            where: query,
            include: { customer: true, items: true },
            orderBy: { salesDate: 'desc' },
        });
    }
    async createReturn(data) {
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
    async createProductionPlan(data) {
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
    async getProductionPlans(query = {}) {
        return this.prisma.productionPlan.findMany({
            where: query,
            include: { items: true },
            orderBy: { planDate: 'desc' },
        });
    }
    async createFinishedIn(data) {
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
    async createFabricOrder(data) {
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
    async createFabricArrival(data) {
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
    async createPiecework(data) {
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
    async getEmployeePiecework(employeeId, startDate, endDate) {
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
    async getRecordsByTable(table, query = {}) {
        const model = this.getModelName(table);
        const hasModel = !!this.prisma[model];
        const { page, pageSize, ...where } = query;
        console.log('[DEBUG] table:', table, 'model:', model, 'hasModel:', hasModel);
        if (hasModel) {
            return this.prisma[model].findMany({
                where,
                orderBy: { createdAt: 'desc' },
            });
        }
        if (table.startsWith('basic_')) {
            const records = await this.prisma.genericRecord.findMany({
                where: { storeName: table },
                orderBy: { createdAt: 'desc' },
            });
            return records.map(r => ({ id: r.id, ...(r.data || {}), createdAt: r.createdAt, updatedAt: r.updatedAt }));
        }
        return this.prisma.genericRecord.findMany({
            where: { storeName: table },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createRecord(table, data) {
        const model = this.getModelName(table);
        const hasModel = !!this.prisma[model];
        if (hasModel) {
            const noField = this.getNoField(table);
            const no = noField ? await this.generateNo(this.getPrefix(table)) : null;
            try {
                let recordData = noField ? { ...data, [noField]: no } : { ...data };
                if (model === 'style' && recordData.styleNo) {
                    recordData.name = recordData.styleNo;
                }
                return await this.prisma[model].create({
                    data: recordData,
                });
            }
            catch (e) {
                if (e.code === 'P2002') {
                    const err = new Error('该记录已存在，不能重复添加');
                    err.statusCode = 409;
                    throw err;
                }
                throw e;
            }
        }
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
        const recordNo = await this.generateGenericNo(table);
        return this.prisma.genericRecord.create({
            data: {
                storeName: table,
                recordNo,
                data: data,
            },
        });
    }
    async updateRecord(table, id, data) {
        const model = this.getModelName(table);
        const hasModel = !!this.prisma[model];
        if (hasModel) {
            return this.prisma[model].update({ where: { id }, data });
        }
        if (table.startsWith('basic_')) {
            const { id, createdAt, updatedAt, ...rest } = data;
            const record = await this.prisma.genericRecord.findUnique({ where: { id } });
            return this.prisma.genericRecord.update({
                where: { id },
                data: { data: rest },
            });
        }
        return this.prisma.genericRecord.update({
            where: { id },
            data: { data },
        });
    }
    async deleteRecord(table, id) {
        const model = this.getModelName(table);
        const hasModel = !!this.prisma[model];
        if (hasModel) {
            return this.prisma[model].delete({ where: { id } });
        }
        return this.prisma.genericRecord.delete({ where: { id } });
    }
    async getSalesStats(startDate, endDate) {
        const where = {};
        if (startDate || endDate) {
            where.salesDate = {};
            if (startDate)
                where.salesDate.gte = new Date(startDate);
            if (endDate)
                where.salesDate.lte = new Date(endDate);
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
        const contactMap = {};
        for (const c of contacts) {
            contactMap[c.id] = c.name;
        }
        return receivables.reduce((acc, r) => {
            const customer = contactMap[r.customerId] || '未知';
            if (!acc[customer])
                acc[customer] = 0;
            acc[customer] += Number(r.balance);
            return acc;
        }, {});
    }
    async getInventoryStats() {
        const finishedIn = await this.prisma.finishedIn.findMany();
        return finishedIn.map(f => ({
            inNo: f.inNo,
            inDate: f.inDate,
            totalQuantity: f.totalQuantity,
            status: f.status,
        }));
    }
    async generateGenericNo(storeName) {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const prefix = storeName.slice(0, 2);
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
    async generateNo(prefix) {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const modelMap = {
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
        if (!model)
            return `${prefix}${dateStr}001`;
        const todayStart = new Date(date.toISOString().slice(0, 10));
        const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
        const prefixMap = {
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
    getModelName(table) {
        const map = {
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
            'exec_stds': 'execStd',
            'basic_colors': 'basicColor',
            'basic_composition': 'basicComposition',
            'basic_safety_category': 'basicSafetyCategory',
            'basic_style_type': 'basicStyleType',
            'basic_part': 'basicPart',
            'styles': 'style',
            'unit_names': 'unitName',
            '部位管理': 'basicPart',
            '单位名称': 'unitName',
            '往来单位': 'contactFull',
            '员工信息': 'employeeFull',
            '执行标准管理': 'execStd',
        };
        return map[table] || table;
    }
    getNoField(table) {
        const map = {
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
            '往来单位': 'recordNo',
            '员工信息': 'recordNo',
        };
        return map[table] || null;
    }
    getPrefix(table) {
        const map = {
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
            '往来单位': 'CF',
            '员工信息': 'EF',
        };
        return map[table] || 'REC';
    }
};
exports.ErpService = ErpService;
exports.ErpService = ErpService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ErpService);
//# sourceMappingURL=erp.service.js.map