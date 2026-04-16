import { Module } from '@nestjs/common';
import { ErpController } from './erp.controller';
import { ErpService } from './erp.service';
import { ErpCrudController } from './erp-crud.controller';
import { ErpStatsController } from './erp-stats.controller';

@Module({
  controllers: [ErpController, ErpCrudController, ErpStatsController],
  providers: [ErpService],
  exports: [ErpService],
})
export class ErpModule {}
