import { AuthService } from './auth.service';
import { Role } from '@prisma/client';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(body: {
        username: string;
        password: string;
    }): Promise<{
        access_token: string;
        user: {
            id: any;
            username: any;
            realName: any;
            role: any;
        };
    }>;
    register(body: {
        username: string;
        password: string;
        realName: string;
        role: Role;
    }): Promise<{
        id: any;
        username: any;
        realName: any;
        role: any;
    }>;
    getProfile(req: any): Promise<any>;
    getAllUsers(): Promise<any>;
    updateUser(req: any, body: any): Promise<any>;
    resetPassword(req: any, body: {
        newPassword: string;
    }): Promise<any>;
}
