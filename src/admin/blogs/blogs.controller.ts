import { ApiOperation, ApiConsumes, ApiTags } from '@nestjs/swagger';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/create-blogs.dto';
import { UpdateBlogDto } from './dto/update-blogs.dto';
import { StorageService } from '../../storage/storage.service';
import { imageUploadMulterOptions } from '../../storage/multer.config';

@ApiTags('Admin - Blogs')
@Controller('api/v1/admin/blogs')
export class BlogsController {
  constructor(
    private readonly service: BlogsService,
    private readonly storageService: StorageService,
  ) {}

  @ApiOperation({ summary: 'upload-blog-image', operationId: 'upload-blog-image' })
  @ApiConsumes('multipart/form-data')
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageUploadMulterOptions()))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.storageService.uploadImageResponse(file, 'blogs');
  }

  @ApiOperation({ summary: 'create-blogs', operationId: 'create-blogs' })
  @Post()
  create(@Body() dto: CreateBlogDto) {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'get-all-blogs', operationId: 'get-all-blogs' })
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'bulk-status-blogs', operationId: 'bulk-status-blogs' })
  @Post('bulk-status')
  bulkStatus(@Body() body: { ids: string[]; status: string }) {
    return this.service.bulkStatus(body.ids, body.status);
  }

  @ApiOperation({ summary: 'bulk-delete-blogs', operationId: 'bulk-delete-blogs' })
  @Post('bulk-delete')
  bulkDelete(@Body() body: { ids: string[] }) {
    return this.service.bulkDelete(body.ids);
  }

  @ApiOperation({ summary: 'bulk-import-blogs', operationId: 'bulk-import-blogs' })
  @Post('bulk-import')
  bulkImport(@Body() body: any) {
    let items: any[] = [];
    if (Array.isArray(body)) {
      items = body;
    } else if (body && Array.isArray(body.items)) {
      items = body.items;
    } else if (body && Array.isArray(body.data)) {
      items = body.data;
    } else if (body && Array.isArray(body.blogs)) {
      items = body.blogs;
    } else if (body && typeof body === 'object' && Object.keys(body).length > 0) {
      items = [body];
    }

    if (!items || items.length === 0) {
      throw new BadRequestException('Items array is required for bulk import');
    }
    return this.service.bulkImport(items);
  }

  @ApiOperation({ summary: 'get-blogs-by-id', operationId: 'get-blogs-by-id' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'update-blogs', operationId: 'update-blogs' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBlogDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'delete-blogs', operationId: 'delete-blogs' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
