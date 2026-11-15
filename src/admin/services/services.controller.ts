import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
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
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ServicesService } from './services.service';
import { CreateServiceEntityDto } from './dto/create-services.dto';
import { UpdateServiceEntityDto } from './dto/update-services.dto';
import { StorageService } from '../../storage/storage.service';
import { imageUploadMulterOptions } from '../../storage/multer.config';

@ApiTags('Admin - Services')
@Controller('api/v1/admin/services')
export class ServicesController {
  constructor(
    private readonly service: ServicesService,
    private readonly storageService: StorageService,
  ) {}

  @ApiOperation({ summary: 'upload-service-image', operationId: 'upload-service-image' })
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

  @ApiOperation({ summary: 'get-all-services', operationId: 'get-all-services' })
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'get-services-by-id', operationId: 'get-services-by-id' })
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
