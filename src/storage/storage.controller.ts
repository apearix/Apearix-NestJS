import {
  BadRequestException,
  Controller,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { imageUploadMulterOptions } from './multer.config';
import { StorageService, UploadedImageResponse } from './storage.service';

const ALLOWED_MEDIA_FOLDERS = new Set([
  'media',
  'editor',
  'blogs',
  'projects',
  'products',
  'services',
  'categories',
  'pages',
  'faqs',
  'avatars',
  'settings',
]);

@ApiTags('Admin - Media')
@Controller('api/v1/admin/media')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @ApiOperation({
    summary: 'upload-admin-media',
    operationId: 'upload-admin-media',
  })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({
    name: 'folder',
    required: false,
    description: 'Target Cloudinary folder under apearix/',
  })
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageUploadMulterOptions()))
  uploadMedia(
    @UploadedFile() file: Express.Multer.File,
    @Query('folder') folder = 'media',
  ): Promise<UploadedImageResponse> {
    const normalizedFolder = folder.trim().toLowerCase() || 'media';
    if (!ALLOWED_MEDIA_FOLDERS.has(normalizedFolder)) {
      throw new BadRequestException(`Unsupported media folder: ${folder}`);
    }
    return this.storageService.uploadImageResponse(file, normalizedFolder);
  }
}
