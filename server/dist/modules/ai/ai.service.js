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
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AiService = class AiService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSalesRanking(limit = 10) {
        return { data: [], total: 0 };
    }
    async getProductionProgress(orderNo) {
        return { summary: {}, plans: [] };
    }
    async getSalesOrder(customerName) {
        return { data: [], total: 0 };
    }
    async getInventory(styleNo) {
        return { data: [], total: 0 };
    }
    async getFinanceSummary() {
        return { totalReceivable: 0, totalPayable: 0, netBalance: 0, receivableCount: 0, payableCount: 0 };
    }
    async getCustomerContext(name) {
        return { error: '客户不存在' };
    }
    async getContacts(type) {
        return { data: [], total: 0 };
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AiService);
//# sourceMappingURL=ai.service.js.map