import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ErpService } from './erp.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('财务报表')
@Controller('stats')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ErpStatsController {
  constructor(private erpService: ErpService) {}

  @Get('sales-summary')
  @ApiOperation({ summary: '销售汇总' })
  getSalesSummary(@Query() query: any) {
    return this.erpService.getSalesStats(query.startDate, query.endDate);
  }

  @Get('receivable-summary')
  @ApiOperation({ summary: '应收汇总' })
  getReceivableSummary() {
    return this.erpService.getReceivableStats();
  }

  @Get('inventory-summary')
  @ApiOperation({ summary: '库存汇总' })
  getInventorySummary() {
    return this.erpService.getInventoryStats();
  }
}
