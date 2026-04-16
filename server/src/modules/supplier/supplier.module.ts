import { Module } from '@nestjs/common';
import { SupplierController } from './supplier.controller';
import { SupplierService } from './supplier.service';

@Module({
  controllers: [SupplierController],
  providers: [SupplierService],
  exports: [SupplierService],
})
export class SupplierModule {}

// ==================== 供应商API（待扩展）====================
// 当前占位，后期供应商沟通后完善
// 
// 计划接口：
// POST /supplier/fabric-arrival    - 供应商提交到货
// POST /supplier/accessories-arrival - 供应商提交辅料到货
// GET  /supplier/orders            - 供应商查看自己的订单
// POST /supplier/confirm            - 供应商确认订单
