import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ErpService } from './erp.service';

// ⚠️ 测试阶段关掉 JWT，后续加回来
// import { JwtAuthGuard } from '../auth/jwt-auth.guard';
// const Auth = { ...UseGuards(JwtAuthGuard), ApiBearerAuth: ApiBearerAuth() };

@ApiTags('ERP业务')
@Controller('erp')
export class ErpController {
  constructor(private erpService: ErpService) {}

  // ==================== 销售 ====================
  @Post('sales-order')
  @ApiOperation({ summary: '创建销售订单' })
  createSalesOrder(@Body() body: any) {
    return this.erpService.createSalesOrder(body);
  }

  @Get('sales-orders')
  @ApiOperation({ summary: '获取销售订单列表' })
  getSalesOrders(@Query() query: any) {
    return this.erpService.getSalesOrders(query);
  }

  @Post('clothing-sales')
  @ApiOperation({ summary: '创建服装销售' })
  createClothingSales(@Body() body: any) {
    return this.erpService.createClothingSales(body);
  }

  @Get('clothing-sales')
  @ApiOperation({ summary: '获取服装销售列表' })
  getClothingSales(@Query() query: any) {
    return this.erpService.getClothingSales(query);
  }

  // ==================== 退货 ====================
  @Post('return')
  @ApiOperation({ summary: '创建退货单' })
  createReturn(@Body() body: any) {
    return this.erpService.createReturn(body);
  }

  // ==================== 生产 ====================
  @Post('production-plan')
  @ApiOperation({ summary: '创建生产计划' })
  createProductionPlan(@Body() body: any) {
    return this.erpService.createProductionPlan(body);
  }

  @Get('production-plans')
  @ApiOperation({ summary: '获取生产计划列表' })
  getProductionPlans(@Query() query: any) {
    return this.erpService.getProductionPlans(query);
  }

  @Post('finished-in')
  @ApiOperation({ summary: '创建成品入库' })
  createFinishedIn(@Body() body: any) {
    return this.erpService.createFinishedIn(body);
  }

  // ==================== 面料 ====================
  @Post('fabric-order')
  @ApiOperation({ summary: '创建面料订货' })
  createFabricOrder(@Body() body: any) {
    return this.erpService.createFabricOrder(body);
  }

  @Post('fabric-arrival')
  @ApiOperation({ summary: '创建面料到货' })
  createFabricArrival(@Body() body: any) {
    return this.erpService.createFabricArrival(body);
  }

  // ==================== 员工 ====================
  @Post('piecework')
  @ApiOperation({ summary: '创建计件记录' })
  createPiecework(@Body() body: any) {
    return this.erpService.createPiecework(body);
  }

  @Get('piecework/:employeeId')
  @ApiOperation({ summary: '获取员工计件记录' })
  getPiecework(@Param('employeeId') employeeId: string, @Query() query: any) {
    return this.erpService.getEmployeePiecework(employeeId, query.startDate, query.endDate);
  }

  // ==================== 统计 ====================
  @Get('stats/sales')
  @ApiOperation({ summary: '销售统计' })
  getSalesStats(@Query() query: any) {
    return this.erpService.getSalesStats(query.startDate, query.endDate);
  }

  @Get('stats/receivable')
  @ApiOperation({ summary: '应收统计' })
  getReceivableStats() {
    return this.erpService.getReceivableStats();
  }

  @Get('stats/inventory')
  @ApiOperation({ summary: '库存统计' })
  getInventoryStats() {
    return this.erpService.getInventoryStats();
  }

  // ==================== 基础档案 ====================
  @Get('contacts')
  @ApiOperation({ summary: '获取往来单位' })
  getContacts() {
    return this.erpService.getRecordsByTable('contact');
  }

  @Post('contact')
  @ApiOperation({ summary: '创建往来单位' })
  createContact(@Body() body: any) {
    return this.erpService.createRecord('contact', body);
  }

  @Get('employees')
  @ApiOperation({ summary: '获取员工' })
  getEmployees() {
    return this.erpService.getRecordsByTable('employee');
  }

  @Post('employee')
  @ApiOperation({ summary: '创建员工' })
  createEmployee(@Body() body: any) {
    return this.erpService.createRecord('employee', body);
  }

  @Get('styles')
  @ApiOperation({ summary: '获取款式' })
  getStyles() {
    return this.erpService.getRecordsByTable('style');
  }

  @Post('style')
  @ApiOperation({ summary: '创建款式' })
  createStyle(@Body() body: any) {
    return this.erpService.createRecord('style', body);
  }

  @Get('fabrics')
  @ApiOperation({ summary: '获取面料' })
  getFabrics() {
    return this.erpService.getRecordsByTable('fabric');
  }

  @Post('fabric')
  @ApiOperation({ summary: '创建面料' })
  createFabric(@Body() body: any) {
    return this.erpService.createRecord('fabric', body);
  }

  // ==================== 通用动态 Store CRUD ====================
  // 所有中文名 store（往来单位、服装销售、销售订单等）走这组路由

  @Get('store/:storeName')
  @ApiOperation({ summary: '获取某 Store 所有记录' })
  getStoreRecords(@Param('storeName') storeName: string) {
    return this.erpService.getRecordsByTable(storeName);
  }

  @Post('store/:storeName')
  @ApiOperation({ summary: '创建某 Store 记录' })
  createStoreRecord(@Param('storeName') storeName: string, @Body() body: any) {
    return this.erpService.createRecord(storeName, body);
  }

  @Put('store/:storeName/:id')
  @ApiOperation({ summary: '更新某 Store 记录' })
  updateStoreRecord(@Param('storeName') storeName: string, @Param('id') id: string, @Body() body: any) {
    return this.erpService.updateRecord(storeName, id, body);
  }

  @Delete('store/:storeName/:id')
  @ApiOperation({ summary: '删除某 Store 记录' })
  deleteStoreRecord(@Param('storeName') storeName: string, @Param('id') id: string) {
    return this.erpService.deleteRecord(storeName, id);
  }
}
