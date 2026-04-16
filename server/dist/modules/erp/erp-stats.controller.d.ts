import { ErpService } from './erp.service';
export declare class ErpStatsController {
    private erpService;
    constructor(erpService: ErpService);
    getSalesSummary(query: any): Promise<{
        totalSales: any;
        totalReturns: any;
        netSales: number;
        salesCount: any;
        returnsCount: any;
    }>;
    getReceivableSummary(): Promise<any>;
    getInventorySummary(): Promise<any>;
}
