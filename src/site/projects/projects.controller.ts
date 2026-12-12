import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SiteProjectsService } from './projects.service';

@ApiTags('Site - Projects')
@Controller('api/v1/projects')
export class SiteProjectsController {
  constructor(private readonly service: SiteProjectsService) {}

  @ApiOperation({
    summary: 'site-get-all-projects',
    operationId: 'site-get-all-projects',
    description: 'Get all active projects (Apearix products and client projects) for public site',
  })
  @ApiQuery({ name: 'search', required: false, description: 'Search by project name, tagline, or industry' })
  @ApiQuery({ name: 'category', required: false, description: 'Category slug or ID' })
  @ApiQuery({ name: 'project_type', required: false, description: 'Filter by project_type: 1 (Apearix Product) or 2 (Client Project)' })
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('project_type') project_type?: string,
  ) {
    return this.service.findAllActive({ search, category, project_type });
  }

  @ApiOperation({
    summary: 'site-get-project-by-id-or-slug',
    operationId: 'site-get-project-by-id-or-slug',
    description: 'Get a single active project by ID or slug',
  })
  @ApiParam({ name: 'idOrSlug', description: 'Project ID or Slug' })
  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.service.findOneActive(idOrSlug);
  }
}
