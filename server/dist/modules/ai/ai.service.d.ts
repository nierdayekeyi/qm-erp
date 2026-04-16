import { PrismaService } from '../prisma/prisma.service';
export declare class AiService {
    private prisma;
    constructor(prisma: PrismaService);
    getSalesRanking(limit?: number): Promise<{
        data: any[];
        total: number;
    }>;
    getProductionProgress(orderNo?: string): Promise<{
        summary: {};
        plans: any[];
    }>;
    getSalesOrder(customerName?: string): Promise<{
        data: any[];
        total: number;
    }>;
    getInventory(styleNo?: string): Promise<{
        data: any[];
        total: number;
    }>;
    getFinanceSummary(): Promise<{
        totalReceivable: number;
        totalPayable: number;
        netBalance: number;
        receivableCount: number;
        payableCount: number;
    }>;
    getCustomerContext(name: string): Promise<{
        error: string;
    }>;
    getContacts(type?: string): Promise<{
        data: any[];
        total: number;
    }>;
}
