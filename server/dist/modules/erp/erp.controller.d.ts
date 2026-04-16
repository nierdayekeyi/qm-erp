import { ErpService } from './erp.service';
export declare class ErpController {
    private erpService;
    constructor(erpService: ErpService);
    createSalesOrder(body: any): Promise<any>;
    getSalesOrders(query: any): Promise<any>;
    createClothingSales(body: any): Promise<any>;
    getClothingSales(query: any): Promise<any>;
    createReturn(body: any): Promise<any>;
    createProductionPlan(body: any): Promise<any>;
    getProductionPlans(query: any): Promise<any>;
    createFinishedIn(body: any): Promise<any>;
    createFabricOrder(body: any): Promise<any>;
    createFabricArrival(body: any): Promise<any>;
    createPiecework(body: any): Promise<any>;
    getPiecework(employeeId: string, query: any): Promise<any>;
    getSalesStats(query: any): Promise<{
        totalSales: any;
        totalReturns: any;
        netSales: number;
        salesCount: any;
        returnsCount: any;
    }>;
    getReceivableStats(): Promise<any>;
    getInventoryStats(): Promise<any>;
    getContacts(): Promise<any>;
    createContact(body: any): Promise<any>;
    getEmployees(): Promise<any>;
    createEmployee(body: any): Promise<any>;
    getStyles(): Promise<any>;
    createStyle(body: any): Promise<any>;
    getFabrics(): Promise<any>;
    createFabric(body: any): Promise<any>;
    getStoreRecords(storeName: string): Promise<any>;
    createStoreRecord(storeName: string, body: any): Promise<any>;
    updateStoreRecord(storeName: string, id: string, body: any): Promise<any>;
    deleteStoreRecord(storeName: string, id: string): Promise<any>;
}
