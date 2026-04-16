import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ErpService } from './erp.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('通用CRUD')
@Controller('crud')
// TODO: 上线后加回 @UseGuards(JwtAuthGuard) + @ApiBearerAuth()
export class ErpCrudController {
  constructor(private erpService: ErpService) {}

  @Get(':table')
  @ApiOperation({ summary: '查询记录' })
  getRecords(@Param('table') table: string, @Query() query: any) {
    return this.erpService.getRecordsByTable(table, query);
  }

  @Post(':table')
  @ApiOperation({ summary: '创建记录' })
  createRecord(@Param('table') table: string, @Body() body: any) {
    return this.erpService.createRecord(table, body);
  }

  @Put(':table/:id')
  @ApiOperation({ summary: '更新记录' })
  updateRecord(@Param('table') table: string, @Param('id') id: string, @Body() body: any) {
    return this.erpService.updateRecord(table, id, body);
  }

  @Delete(':table/:id')
  @ApiOperation({ summary: '删除记录' })
  deleteRecord(@Param('table') table: string, @Param('id') id: string) {
    return this.erpService.deleteRecord(table, id);
  }
}
