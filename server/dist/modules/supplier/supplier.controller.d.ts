import { SupplierService } from './supplier.service';
export declare class SupplierController {
    private supplierService;
    constructor(supplierService: SupplierService);
    getOrders(token: string): Promise<{
        fabricOrders: any[];
        accessoriesOrders: any[];
    }>;
    submitFabricArrival(token: string, body: any): Promise<{
        message: string;
        data: any;
    }>;
    createToken(body: {
        supplierName: string;
        contactName?: string;
        contactPhone?: string;
        expiresAt?: string;
    }): Promise<any>;
}
