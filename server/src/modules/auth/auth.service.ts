import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // 登录
  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { username } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const payload = { sub: user.id, username: user.username, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        realName: user.realName,
        role: user.role,
      },
    };
  }

  // 注册（仅管理员可操作）
  async register(username: string, password: string, realName: string, role: Role) {
    const exist = await this.prisma.user.findUnique({ where: { username } });
    if (exist) {
      throw new ConflictException('用户名已存在');
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: { username, password: hashed, realName, role },
    });

    return {
      id: user.id,
      username: user.username,
      realName: user.realName,
      role: user.role,
    };
  }

  // 获取当前用户信息
  async getProfile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, realName: true, role: true, isActive: true },
    });
  }

  // 获取所有用户（管理员）
  async getAllUsers() {
    return this.prisma.user.findMany({
      select: { id: true, username: true, realName: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 更新用户
  async updateUser(userId: string, data: { realName?: string; role?: Role; isActive?: boolean }) {
    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, username: true, realName: true, role: true, isActive: true },
    });
  }

  // 重置密码（管理员）
  async resetPassword(userId: string, newPassword: string) {
    const hashed = await bcrypt.hash(newPassword, 10);
    return this.prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });
  }
}
