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
exports.SupplierAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SupplierAuthGuard = class SupplierAuthGuard {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = request.headers['x-supplier-token'];
        if (!token) {
            throw new common_1.UnauthorizedException('缺少供应商Token');
        }
        const supplier = await this.prisma.supplierToken.findUnique({
            where: { token, isActive: true },
        });
        if (!supplier) {
            throw new common_1.UnauthorizedException('无效的供应商Token');
        }
        if (supplier.expiresAt && new Date() > supplier.expiresAt) {
            throw new common_1.UnauthorizedException('供应商Token已过期');
        }
        request.supplier = supplier;
        return true;
    }
};
exports.SupplierAuthGuard = SupplierAuthGuard;
exports.SupplierAuthGuard = SupplierAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SupplierAuthGuard);
//# sourceMappingURL=supplier-auth.guard.js.map