import { ErpService } from './erp.service';
export declare class ErpCrudController {
    private erpService;
    constructor(erpService: ErpService);
    getRecords(table: string, query: any): Promise<any>;
    createRecord(table: string, body: any): Promise<any>;
    updateRecord(table: string, id: string, body: any): Promise<any>;
    deleteRecord(table: string, id: string): Promise<any>;
}
