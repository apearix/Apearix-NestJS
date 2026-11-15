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
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-products.dto';
import { UpdateProductDto } from './dto/update-products.dto';
import { StorageService } from '../../storage/storage.service';
import { imageUploadMulterOptions } from '../../storage/multer.config';

@ApiTags('Admin - Products')
@Controller('api/v1/admin/products')
export class ProductsController {
  constructor(
    private readonly service: ProductsService,
    private readonly storageService: StorageService,
  ) {}

  @ApiOperation({ summary: 'upload-product-image', operationId: 'upload-product-image' })
  @ApiConsumes('multipart/form-data')
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageUploadMulterOptions()))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.storageService.uploadImageResponse(file, 'products');
  }

  @ApiOperation({ summary: 'create-products', operationId: 'create-products' })
  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'get-all-products', operationId: 'get-all-products' })
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'get-products-by-id', operationId: 'get-products-by-id' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'update-products', operationId: 'update-products' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'delete-products', operationId: 'delete-products' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
