import { Controller, Get, Post, Body, Headers, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SupplierService } from './supplier.service';
import { SupplierAuthGuard } from './supplier-auth.guard';

@ApiTags('供应商API')
@Controller('supplier')
export class SupplierController {
  constructor(private supplierService: SupplierService) {}

  // 供应商Token认证（无需JWT，用Token直接访问）
  @Get('orders')
  @UseGuards(SupplierAuthGuard)
  @ApiOperation({ summary: '供应商查看订单' })
  getOrders(@Headers('x-supplier-token') token: string) {
    return this.supplierService.getSupplierOrders(token);
  }

  // 供应商提交到货（后期实现）
  @Post('fabric-arrival')
  @UseGuards(SupplierAuthGuard)
  @ApiOperation({ summary: '供应商提交面料到货' })
  submitFabricArrival(@Headers('x-supplier-token') token: string, @Body() body: any) {
    return this.supplierService.submitArrival(token, body);
  }

  // 管理员：为供应商生成Token
  @Post('token')
  @ApiOperation({ summary: '生成供应商Token（管理员）' })
  async createToken(@Body() body: { supplierName: string; contactName?: string; contactPhone?: string; expiresAt?: string }) {
    const { PrismaService } = await import('../prisma/prisma.service');
    const prisma = new PrismaService();
    const token = require('crypto').randomUUID();
    
    return prisma.supplierToken.create({
      data: {
        token,
        supplierName: body.supplierName,
        contactName: body.contactName,
        contactPhone: body.contactPhone,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        userId: 'system', // 实际应从JWT获取
      },
    });
  }
}
