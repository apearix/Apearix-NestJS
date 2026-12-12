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
import { CreateProjectDto } from './dto/create-projects.dto';
import { UpdateProjectDto } from './dto/update-projects.dto';
import { ProjectsService } from './projects.service';

@ApiTags('Admin - Projects')
@Controller('api/v1/admin/projects')
export class ProjectsController {
  constructor(
    private readonly service: ProjectsService,
    private readonly storageService: StorageService,
  ) {}

  @ApiOperation({
    summary: 'upload-project-image',
    operationId: 'upload-project-image',
  })
  @ApiConsumes('multipart/form-data')
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageUploadMulterOptions()))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.storageService.uploadImageResponse(file, 'projects');
  }

  @ApiOperation({ summary: 'create-projects', operationId: 'create-projects' })
  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.service.create(dto);
  }

  @ApiOperation({
    summary: 'get-all-projects',
    operationId: 'get-all-projects',
  })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'project_type', required: false, description: '1 (Apearix Product) or 2 (Client Project)' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'is_active', required: false })
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('project_type') project_type?: string,
    @Query('category') category?: string,
    @Query('is_active') is_active?: string,
  ) {
    return this.service.findAll({
      search,
      project_type,
      category,
      is_active,
    });
  }

  @ApiOperation({
    summary: 'bulk-status-projects',
    operationId: 'bulk-status-projects',
  })
  @Post('bulk-status')
  bulkStatus(@Body() body: { ids: string[]; is_active: boolean }) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('ids array is required');
    }
    return this.service.bulkStatus(body.ids, body.is_active);
  }

  @ApiOperation({
    summary: 'bulk-delete-projects',
    operationId: 'bulk-delete-projects',
  })
  @Post('bulk-delete')
  bulkDelete(@Body() body: { ids: string[] }) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('ids array is required');
    }
    return this.service.bulkDelete(body.ids);
  }

  @ApiOperation({
    summary: 'bulk-import-projects',
    operationId: 'bulk-import-projects',
  })
  @Post('bulk-import')
  bulkImport(@Body() body: any) {
    let items: CreateProjectDto[] = [];
    if (Array.isArray(body)) {
      items = body;
    } else if (body && Array.isArray(body.items)) {
      items = body.items;
    } else if (body && Array.isArray(body.data)) {
      items = body.data;
    } else if (body && Array.isArray(body.projects)) {
      items = body.projects;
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
    summary: 'get-projects-by-id',
    operationId: 'get-projects-by-id',
  })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'update-projects', operationId: 'update-projects' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'delete-projects', operationId: 'delete-projects' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
