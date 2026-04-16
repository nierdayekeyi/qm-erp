import { PrismaService } from '../prisma/prisma.service';
export declare class SupplierService {
    private prisma;
    constructor(prisma: PrismaService);
    validateToken(token: string): Promise<any>;
    getSupplierOrders(supplierTokenId: string): Promise<{
        fabricOrders: any[];
        accessoriesOrders: any[];
    }>;
    submitArrival(supplierTokenId: string, data: any): Promise<{
        message: string;
        data: any;
    }>;
}
