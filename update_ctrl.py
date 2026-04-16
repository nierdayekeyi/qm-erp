#!/usr/bin/env python3
import re

# Update erp.controller.ts
with open('/opt/erp/server/src/modules/erp/erp.controller.ts', 'r') as f:
    c = f.read()

# Remove @UseGuards(JwtAuthGuard)
c = re.sub(r'\s*@UseGuards\(JwtAuthGuard\)', '', c)
# Remove @ApiBearerAuth()
c = re.sub(r'\s*@ApiBearerAuth\(\)', '', c)
# Remove JWT import
c = c.replace("import { JwtAuthGuard } from '../auth/jwt-auth.guard';\n", '')

old_end = '''  @Post('fabric')
  @ApiOperation({ summary: '创建面料' })
  createFabric(@Body() body: any) {
    return this.erpService.createRecord('fabric', body);
  }
}'''

new_end = '''  @Post('fabric')
  @ApiOperation({ summary: '创建面料' })
  createFabric(@Body() body: any) {
    return this.erpService.createRecord('fabric', body);
  }

  // Generic CRUD for all dynamic stores
  @Get('store/:storeName')
  @ApiOperation({ summary: '获取 Store 所有记录' })
  getStoreRecords(@Param('storeName') storeName: string) {
    return this.erpService.getRecordsByTable(storeName);
  }

  @Post('store/:storeName')
  @ApiOperation({ summary: '创建 Store 记录' })
  createStoreRecord(@Param('storeName') storeName: string, @Body() body: any) {
    return this.erpService.createRecord(storeName, body);
  }

  @Put('store/:storeName/:id')
  @ApiOperation({ summary: '更新 Store 记录' })
  updateStoreRecord(@Param('storeName') storeName: string, @Param('id') id: string, @Body() body: any) {
    return this.erpService.updateRecord(storeName, id, body);
  }

  @Delete('store/:storeName/:id')
  @ApiOperation({ summary: '删除 Store 记录' })
  deleteStoreRecord(@Param('storeName') storeName: string, @Param('id') id: string) {
    return this.erpService.deleteRecord(storeName, id);
  }
}'''

c = c.replace(old_end, new_end)

with open('/opt/erp/server/src/modules/erp/erp.controller.ts', 'w') as f:
    f.write(c)

print('erp.controller.ts updated OK')
