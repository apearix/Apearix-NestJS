import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { imageUploadMulterOptions } from '../../storage/multer.config';
import { StorageService } from '../../storage/storage.service';
import { CreateServiceEntityDto } from './dto/create-services.dto';
import { UpdateServiceEntityDto } from './dto/update-services.dto';
import { ServicesService } from './services.service';

@ApiTags('Admin - Services')
@Controller('api/v1/admin/services')
export class ServicesController {
  constructor(
    private readonly service: ServicesService,
    private readonly storageService: StorageService,
  ) {}

  @ApiOperation({
    summary: 'upload-service-image',
    operationId: 'upload-service-image',
  })
  @ApiConsumes('multipart/form-data')
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageUploadMulterOptions()))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.storageService.uploadImageResponse(file, 'services');
  }

  @ApiOperation({ summary: 'create-services', operationId: 'create-services' })
  @Post()
  create(@Body() dto: CreateServiceEntityDto) {
    return this.service.create(dto);
  }

  @ApiOperation({
    summary: 'get-all-services',
    operationId: 'get-all-services',
  })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'is_active', required: false })
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('is_active') is_active?: string,
  ) {
    return this.service.findAll({ search, category, is_active });
  }

  @ApiOperation({
    summary: 'bulk-status-services',
    operationId: 'bulk-status-services',
  })
  @Post('bulk-status')
  bulkStatus(@Body() body: { ids: string[]; is_active: boolean }) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('ids array is required');
    }
    return this.service.bulkStatus(body.ids, body.is_active);
  }

  @ApiOperation({
    summary: 'bulk-delete-services',
    operationId: 'bulk-delete-services',
  })
  @Post('bulk-delete')
  bulkDelete(@Body() body: { ids: string[] }) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('ids array is required');
    }
    return this.service.bulkDelete(body.ids);
  }

  @ApiOperation({
    summary: 'bulk-import-services',
    operationId: 'bulk-import-services',
  })
  @Post('bulk-import')
  bulkImport(@Body() body: any) {
    let items: CreateServiceEntityDto[] = [];
    if (Array.isArray(body)) {
      items = body;
    } else if (body && Array.isArray(body.items)) {
      items = body.items;
    } else if (body && Array.isArray(body.data)) {
      items = body.data;
    } else if (body && Array.isArray(body.services)) {
      items = body.services;
    } else if (
      body &&
      typeof body === 'object' &&
      Object.keys(body).length > 0
    ) {
      items = [body];
    }

    if (!items || items.length === 0) {
      throw new BadRequestException(
        'Items array is required for bulk import',
      );
    }
    return this.service.bulkImport(items);
  }

  @ApiOperation({
    summary: 'get-services-by-id',
    operationId: 'get-services-by-id',
  })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'update-services', operationId: 'update-services' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateServiceEntityDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'delete-services', operationId: 'delete-services' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
