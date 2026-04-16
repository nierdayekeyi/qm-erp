import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AiService {
  constructor(private prisma: PrismaService) {}

  // ==================== AI数据接口（GenericRecord 通 用）====================
  // TODO: Prisma schema 补全后启用对应表

  async getSalesRanking(limit: number = 10) {
    return { data: [], total: 0 };
  }

  async getProductionProgress(orderNo?: string) {
    return { summary: {}, plans: [] };
  }

  async getSalesOrder(customerName?: string) {
    return { data: [], total: 0 };
  }

  async getInventory(styleNo?: string) {
    return { data: [], total: 0 };
  }

  async getFinanceSummary() {
    return { totalReceivable: 0, totalPayable: 0, netBalance: 0, receivableCount: 0, payableCount: 0 };
  }

  async getCustomerContext(name: string) {
    return { error: '客户不存在' };
  }

  async getContacts(type?: string) {
    return { data: [], total: 0 };
  }
}
