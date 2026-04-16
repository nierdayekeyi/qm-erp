import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from './modules/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { ErpModule } from './modules/erp/erp.module';
import { SupplierModule } from './modules/supplier/supplier.module';
import { AiModule } from './modules/ai/ai.module';
import { UploadModule } from './modules/upload/upload.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'erp-secret-key-2024',
      signOptions: { expiresIn: '7d' },
    }),
    PrismaModule,
    AuthModule,
    ErpModule,
    SupplierModule,
    AiModule,
    UploadModule,
  ],
})
export class AppModule {}
