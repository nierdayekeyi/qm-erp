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
exports.ErpCrudController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const erp_service_1 = require("./erp.service");
let ErpCrudController = class ErpCrudController {
    constructor(erpService) {
        this.erpService = erpService;
    }
    getRecords(table, query) {
        return this.erpService.getRecordsByTable(table, query);
    }
    createRecord(table, body) {
        return this.erpService.createRecord(table, body);
    }
    updateRecord(table, id, body) {
        return this.erpService.updateRecord(table, id, body);
    }
    deleteRecord(table, id) {
        return this.erpService.deleteRecord(table, id);
    }
};
exports.ErpCrudController = ErpCrudController;
__decorate([
    (0, common_1.Get)(':table'),
    (0, swagger_1.ApiOperation)({ summary: '查询记录' }),
    __param(0, (0, common_1.Param)('table')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ErpCrudController.prototype, "getRecords", null);
__decorate([
    (0, common_1.Post)(':table'),
    (0, swagger_1.ApiOperation)({ summary: '创建记录' }),
    __param(0, (0, common_1.Param)('table')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ErpCrudController.prototype, "createRecord", null);
__decorate([
    (0, common_1.Put)(':table/:id'),
    (0, swagger_1.ApiOperation)({ summary: '更新记录' }),
    __param(0, (0, common_1.Param)('table')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], ErpCrudController.prototype, "updateRecord", null);
__decorate([
    (0, common_1.Delete)(':table/:id'),
    (0, swagger_1.ApiOperation)({ summary: '删除记录' }),
    __param(0, (0, common_1.Param)('table')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ErpCrudController.prototype, "deleteRecord", null);
exports.ErpCrudController = ErpCrudController = __decorate([
    (0, swagger_1.ApiTags)('通用CRUD'),
    (0, common_1.Controller)('crud'),
    __metadata("design:paramtypes", [erp_service_1.ErpService])
], ErpCrudController);
//# sourceMappingURL=erp-crud.controller.js.map