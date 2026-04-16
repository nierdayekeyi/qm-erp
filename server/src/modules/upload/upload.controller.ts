import { Controller, Post, UseInterceptors, UploadedFiles, Res, UnauthorizedException } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as path from 'path';
import * as fs from 'fs';
import * as multer from 'multer';
import { Response } from 'express';

@ApiTags('文件上传')
@Controller('upload')
export class UploadController {
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'style-images');

  constructor() {
    const dir = this.uploadDir;
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private static readonly _diskStorage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, path.join(process.cwd(), 'uploads', 'style-images')),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
      cb(null, name);
    },
  });

  @Post('images')
  @UseInterceptors(FilesInterceptor('files', 4, {
    storage: UploadController._diskStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
  }))
  @ApiOperation({ summary: '上传款式图片（最多4张）' })
  uploadImages(
    @UploadedFiles() files: any[],
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!files || files.length === 0) {
      throw new UnauthorizedException('请选择要上传的图片');
    }

    const urls = files.map(file => {
      // 返回可访问的 URL 路径
      return `/uploads/style-images/${file.filename}`;
    });

    return { urls };
  }
}
