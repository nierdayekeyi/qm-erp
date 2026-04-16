import { AiService } from './ai.service';
export declare class AiController {
    private aiService;
    constructor(aiService: AiService);
    getSalesRanking(limit?: string): Promise<{
        data: any[];
        total: number;
    }>;
    getProductionProgress(orderNo?: string): Promise<{
        summary: {};
        plans: any[];
    }>;
    getSalesOrder(customer?: string): Promise<{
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
    getContacts(type?: string): Promise<{
        data: any[];
        total: number;
    }>;
    getCustomerContext(name: string): Promise<{
        error: string;
    }>;
}
