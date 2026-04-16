import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('AI数据接口')
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Get('sales-ranking')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取销售排名（AI用）' })
  getSalesRanking(@Query('limit') limit?: string) {
    return this.aiService.getSalesRanking(limit ? parseInt(limit) : 10);
  }

  @Get('production-progress')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取生产进度（AI用）' })
  getProductionProgress(@Query('orderNo') orderNo?: string) {
    return this.aiService.getProductionProgress(orderNo);
  }

  @Get('sales-orders')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取销售订单（AI用）' })
  getSalesOrder(@Query('customer') customer?: string) {
    return this.aiService.getSalesOrder(customer);
  }

  @Get('inventory')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取库存数据（AI用）' })
  getInventory(@Query('styleNo') styleNo?: string) {
    return this.aiService.getInventory(styleNo);
  }

  @Get('finance-summary')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取财务汇总（AI用）' })
  getFinanceSummary() {
    return this.aiService.getFinanceSummary();
  }

  @Get('contacts')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取往来单位（AI用）' })
  getContacts(@Query('type') type?: string) {
    return this.aiService.getContacts(type);
  }

  @Get('customer-context')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '获取客户业务上下文（AI用）' })
  getCustomerContext(@Query('name') name: string) {
    return this.aiService.getCustomerContext(name);
  }
}
