import { Response } from 'express';
export declare class UploadController {
    private readonly uploadDir;
    constructor();
    private static readonly _diskStorage;
    uploadImages(files: any[], res: Response): {
        urls: string[];
    };
}
