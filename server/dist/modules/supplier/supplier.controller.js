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
exports.SupplierController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const supplier_service_1 = require("./supplier.service");
const supplier_auth_guard_1 = require("./supplier-auth.guard");
let SupplierController = class SupplierController {
    constructor(supplierService) {
        this.supplierService = supplierService;
    }
    getOrders(token) {
        return this.supplierService.getSupplierOrders(token);
    }
    submitFabricArrival(token, body) {
        return this.supplierService.submitArrival(token, body);
    }
    async createToken(body) {
        const { PrismaService } = await Promise.resolve().then(() => require('../prisma/prisma.service'));
        const prisma = new PrismaService();
        const token = require('crypto').randomUUID();
        return prisma.supplierToken.create({
            data: {
                token,
                supplierName: body.supplierName,
                contactName: body.contactName,
                contactPhone: body.contactPhone,
                expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
                userId: 'system',
            },
        });
    }
};
exports.SupplierController = SupplierController;
__decorate([
    (0, common_1.Get)('orders'),
    (0, common_1.UseGuards)(supplier_auth_guard_1.SupplierAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: '供应商查看订单' }),
    __param(0, (0, common_1.Headers)('x-supplier-token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SupplierController.prototype, "getOrders", null);
__decorate([
    (0, common_1.Post)('fabric-arrival'),
    (0, common_1.UseGuards)(supplier_auth_guard_1.SupplierAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: '供应商提交面料到货' }),
    __param(0, (0, common_1.Headers)('x-supplier-token')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SupplierController.prototype, "submitFabricArrival", null);
__decorate([
    (0, common_1.Post)('token'),
    (0, swagger_1.ApiOperation)({ summary: '生成供应商Token（管理员）' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SupplierController.prototype, "createToken", null);
exports.SupplierController = SupplierController = __decorate([
    (0, swagger_1.ApiTags)('供应商API'),
    (0, common_1.Controller)('supplier'),
    __metadata("design:paramtypes", [supplier_service_1.SupplierService])
], SupplierController);
//# sourceMappingURL=supplier.controller.js.map