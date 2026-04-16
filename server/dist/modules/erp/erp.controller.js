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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErpController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const erp_service_1 = require("./erp.service");
let ErpController = class ErpController {
    constructor(erpService) {
        this.erpService = erpService;
    }
    createSalesOrder(body) {
        return this.erpService.createSalesOrder(body);
    }
    getSalesOrders(query) {
        return this.erpService.getSalesOrders(query);
    }
    createClothingSales(body) {
        return this.erpService.createClothingSales(body);
    }
    getClothingSales(query) {
        return this.erpService.getClothingSales(query);
    }
    createReturn(body) {
        return this.erpService.createReturn(body);
    }
    createProductionPlan(body) {
        return this.erpService.createProductionPlan(body);
    }
    getProductionPlans(query) {
        return this.erpService.getProductionPlans(query);
    }
    createFinishedIn(body) {
        return this.erpService.createFinishedIn(body);
    }
    createFabricOrder(body) {
        return this.erpService.createFabricOrder(body);
    }
    createFabricArrival(body) {
        return this.erpService.createFabricArrival(body);
    }
    createPiecework(body) {
        return this.erpService.createPiecework(body);
    }
    getPiecework(employeeId, query) {
        return this.erpService.getEmployeePiecework(employeeId, query.startDate, query.endDate);
    }
    getSalesStats(query) {
        return this.erpService.getSalesStats(query.startDate, query.endDate);
    }
    getReceivableStats() {
        return this.erpService.getReceivableStats();
    }
    getInventoryStats() {
        return this.erpService.getInventoryStats();
    }
    getContacts() {
        return this.erpService.getRecordsByTable('contact');
    }
    createContact(body) {
        return this.erpService.createRecord('contact', body);
    }
    getEmployees() {
        return this.erpService.getRecordsByTable('employee');
    }
    createEmployee(body) {
        return this.erpService.createRecord('employee', body);
    }
    getStyles() {
        return this.erpService.getRecordsByTable('style');
    }
    createStyle(body) {
        return this.erpService.createRecord('style', body);
    }
    getFabrics() {
        return this.erpService.getRecordsByTable('fabric');
    }
    createFabric(body) {
        return this.erpService.createRecord('fabric', body);
    }
    getStoreRecords(storeName) {
        return this.erpService.getRecordsByTable(storeName);
    }
    createStoreRecord(storeName, body) {
        return this.erpService.createRecord(storeName, body);
    }
    updateStoreRecord(storeName, id, body) {
        return this.erpService.updateRecord(storeName, id, body);
    }
    deleteStoreRecord(storeName, id) {
        return this.erpService.deleteRecord(storeName, id);
    }
};
exports.ErpController = ErpController;
__decorate([
    (0, common_1.Post)('sales-order'),
    (0, swagger_1.ApiOperation)({ summary: '创建销售订单' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createSalesOrder", null);
__decorate([
    (0, common_1.Get)('sales-orders'),
    (0, swagger_1.ApiOperation)({ summary: '获取销售订单列表' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getSalesOrders", null);
__decorate([
    (0, common_1.Post)('clothing-sales'),
    (0, swagger_1.ApiOperation)({ summary: '创建服装销售' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createClothingSales", null);
__decorate([
    (0, common_1.Get)('clothing-sales'),
    (0, swagger_1.ApiOperation)({ summary: '获取服装销售列表' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getClothingSales", null);
__decorate([
    (0, common_1.Post)('return'),
    (0, swagger_1.ApiOperation)({ summary: '创建退货单' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createReturn", null);
__decorate([
    (0, common_1.Post)('production-plan'),
    (0, swagger_1.ApiOperation)({ summary: '创建生产计划' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createProductionPlan", null);
__decorate([
    (0, common_1.Get)('production-plans'),
    (0, swagger_1.ApiOperation)({ summary: '获取生产计划列表' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getProductionPlans", null);
__decorate([
    (0, common_1.Post)('finished-in'),
    (0, swagger_1.ApiOperation)({ summary: '创建成品入库' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createFinishedIn", null);
__decorate([
    (0, common_1.Post)('fabric-order'),
    (0, swagger_1.ApiOperation)({ summary: '创建面料订货' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createFabricOrder", null);
__decorate([
    (0, common_1.Post)('fabric-arrival'),
    (0, swagger_1.ApiOperation)({ summary: '创建面料到货' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createFabricArrival", null);
__decorate([
    (0, common_1.Post)('piecework'),
    (0, swagger_1.ApiOperation)({ summary: '创建计件记录' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createPiecework", null);
__decorate([
    (0, common_1.Get)('piecework/:employeeId'),
    (0, swagger_1.ApiOperation)({ summary: '获取员工计件记录' }),
    __param(0, (0, common_1.Param)('employeeId')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getPiecework", null);
__decorate([
    (0, common_1.Get)('stats/sales'),
    (0, swagger_1.ApiOperation)({ summary: '销售统计' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getSalesStats", null);
__decorate([
    (0, common_1.Get)('stats/receivable'),
    (0, swagger_1.ApiOperation)({ summary: '应收统计' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getReceivableStats", null);
__decorate([
    (0, common_1.Get)('stats/inventory'),
    (0, swagger_1.ApiOperation)({ summary: '库存统计' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getInventoryStats", null);
__decorate([
    (0, common_1.Get)('contacts'),
    (0, swagger_1.ApiOperation)({ summary: '获取往来单位' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getContacts", null);
__decorate([
    (0, common_1.Post)('contact'),
    (0, swagger_1.ApiOperation)({ summary: '创建往来单位' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createContact", null);
__decorate([
    (0, common_1.Get)('employees'),
    (0, swagger_1.ApiOperation)({ summary: '获取员工' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getEmployees", null);
__decorate([
    (0, common_1.Post)('employee'),
    (0, swagger_1.ApiOperation)({ summary: '创建员工' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createEmployee", null);
__decorate([
    (0, common_1.Get)('styles'),
    (0, swagger_1.ApiOperation)({ summary: '获取款式' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getStyles", null);
__decorate([
    (0, common_1.Post)('style'),
    (0, swagger_1.ApiOperation)({ summary: '创建款式' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createStyle", null);
__decorate([
    (0, common_1.Get)('fabrics'),
    (0, swagger_1.ApiOperation)({ summary: '获取面料' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getFabrics", null);
__decorate([
    (0, common_1.Post)('fabric'),
    (0, swagger_1.ApiOperation)({ summary: '创建面料' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createFabric", null);
__decorate([
    (0, common_1.Get)('store/:storeName'),
    (0, swagger_1.ApiOperation)({ summary: '获取某 Store 所有记录' }),
    __param(0, (0, common_1.Param)('storeName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getStoreRecords", null);
__decorate([
    (0, common_1.Post)('store/:storeName'),
    (0, swagger_1.ApiOperation)({ summary: '创建某 Store 记录' }),
    __param(0, (0, common_1.Param)('storeName')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "createStoreRecord", null);
__decorate([
    (0, common_1.Put)('store/:storeName/:id'),
    (0, swagger_1.ApiOperation)({ summary: '更新某 Store 记录' }),
    __param(0, (0, common_1.Param)('storeName')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "updateStoreRecord", null);
__decorate([
    (0, common_1.Delete)('store/:storeName/:id'),
    (0, swagger_1.ApiOperation)({ summary: '删除某 Store 记录' }),
    __param(0, (0, common_1.Param)('storeName')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "deleteStoreRecord", null);
exports.ErpController = ErpController = __decorate([
    (0, swagger_1.ApiTags)('ERP业务'),
    (0, common_1.Controller)('erp'),
    __metadata("design:paramtypes", [erp_service_1.ErpService])
], ErpController);
//# sourceMappingURL=erp.controller.js.map