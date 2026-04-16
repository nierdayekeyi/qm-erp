import { PrismaService } from '../prisma/prisma.service';
export declare class ErpService {
    private prisma;
    constructor(prisma: PrismaService);
    createSalesOrder(data: any): Promise<any>;
    getSalesOrders(query?: any): Promise<any>;
    createClothingSales(data: any): Promise<any>;
    getClothingSales(query?: any): Promise<any>;
    createReturn(data: any): Promise<any>;
    createProductionPlan(data: any): Promise<any>;
    getProductionPlans(query?: any): Promise<any>;
    createFinishedIn(data: any): Promise<any>;
    createFabricOrder(data: any): Promise<any>;
    createFabricArrival(data: any): Promise<any>;
    createPiecework(data: any): Promise<any>;
    getEmployeePiecework(employeeId: string, startDate?: string, endDate?: string): Promise<any>;
    getRecordsByTable(table: string, query?: any): Promise<any>;
    createRecord(table: string, data: any): Promise<any>;
    updateRecord(table: string, id: string, data: any): Promise<any>;
    deleteRecord(table: string, id: string): Promise<any>;
    getSalesStats(startDate?: string, endDate?: string): Promise<{
        totalSales: any;
        totalReturns: any;
        netSales: number;
        salesCount: any;
        returnsCount: any;
    }>;
    getReceivableStats(): Promise<any>;
    getInventoryStats(): Promise<any>;
    private generateGenericNo;
    private generateNo;
    private getModelName;
    private getNoField;
    private getPrefix;
}
