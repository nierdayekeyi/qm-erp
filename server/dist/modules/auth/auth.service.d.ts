import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(username: string, password: string): Promise<{
        access_token: string;
        user: {
            id: any;
            username: any;
            realName: any;
            role: any;
        };
    }>;
    register(username: string, password: string, realName: string, role: Role): Promise<{
        id: any;
        username: any;
        realName: any;
        role: any;
    }>;
    getProfile(userId: string): Promise<any>;
    getAllUsers(): Promise<any>;
    updateUser(userId: string, data: {
        realName?: string;
        role?: Role;
        isActive?: boolean;
    }): Promise<any>;
    resetPassword(userId: string, newPassword: string): Promise<any>;
}
