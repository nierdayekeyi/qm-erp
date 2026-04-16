import { PrismaService } from '../prisma/prisma.service';
export declare class SupplierAuthGuard {
    private prisma;
    constructor(prisma: PrismaService);
    canActivate(context: any): Promise<boolean>;
}
