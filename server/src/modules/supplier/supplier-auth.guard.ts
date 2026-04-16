import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupplierAuthGuard {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: any): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['x-supplier-token'];

    if (!token) {
      throw new UnauthorizedException('缺少供应商Token');
    }

    const supplier = await this.prisma.supplierToken.findUnique({
      where: { token, isActive: true },
    });

    if (!supplier) {
      throw new UnauthorizedException('无效的供应商Token');
    }

    if (supplier.expiresAt && new Date() > supplier.expiresAt) {
      throw new UnauthorizedException('供应商Token已过期');
    }

    request.supplier = supplier;
    return true;
  }
}
