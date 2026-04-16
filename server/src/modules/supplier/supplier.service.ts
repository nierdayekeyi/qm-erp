import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupplierService {
  constructor(private prisma: PrismaService) {}

  // 供应商Token验证
  async validateToken(token: string) {
    const supplier = await this.prisma.supplierToken.findUnique({
      where: { token, isActive: true },
      include: { user: true },
    });

    if (!supplier) {
      return null;
    }

    // 检查是否过期
    if (supplier.expiresAt && new Date() > supplier.expiresAt) {
      return null;
    }

    return supplier;
  }

  // 获取供应商可访问的订单
  async getSupplierOrders(supplierTokenId: string) {
    // TODO: 等 Prisma schema 定义 fabricOrder/accessoriesOrder 后启用
    return { fabricOrders: [], accessoriesOrders: [] };
  }

  // 供应商提交到货（后期实现）
  async submitArrival(supplierTokenId: string, data: any) {
    // TODO: 等供应商沟通后完善
    return { message: '待供应商接口规范后实现', data };
  }
}
