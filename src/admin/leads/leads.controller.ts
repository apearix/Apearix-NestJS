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
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { LeadStatus } from '../../entities/leads.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { LeadsService } from './leads.service';

@ApiTags('Admin - Leads')
@Controller('api/v1/admin/leads')
export class LeadsController {
  constructor(private readonly service: LeadsService) {}

  @ApiOperation({ summary: 'create-lead', operationId: 'create-lead' })
  @Post()
  create(@Body() dto: CreateLeadDto) {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'get-all-leads', operationId: 'get-all-leads' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'priority', required: false })
  @ApiQuery({ name: 'service', required: false })
  @ApiQuery({ name: 'is_starred', required: false })
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('service') service?: string,
    @Query('is_starred') is_starred?: string,
  ) {
    return this.service.findAll({
      search,
      status,
      priority,
      service,
      is_starred,
    });
  }

  @ApiOperation({ summary: 'get-leads-stats', operationId: 'get-leads-stats' })
  @Get('stats')
  getStats() {
    return this.service.getStats();
  }

  @ApiOperation({
    summary: 'bulk-status-leads',
    operationId: 'bulk-status-leads',
  })
  @Post('bulk-status')
  bulkStatus(@Body() body: { ids: string[]; status: LeadStatus }) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('ids array is required');
    }
    return this.service.bulkStatus(body.ids, body.status);
  }

  @ApiOperation({
    summary: 'bulk-delete-leads',
    operationId: 'bulk-delete-leads',
  })
  @Post('bulk-delete')
  bulkDelete(@Body() body: { ids: string[] }) {
    if (!Array.isArray(body?.ids)) {
      throw new BadRequestException('ids array is required');
    }
    return this.service.bulkDelete(body.ids);
  }

  @ApiOperation({
    summary: 'bulk-import-leads',
    operationId: 'bulk-import-leads',
  })
  @Post('bulk-import')
  bulkImport(@Body() body: any) {
    let items: CreateLeadDto[] = [];
    if (Array.isArray(body)) {
      items = body;
    } else if (body && Array.isArray(body.items)) {
      items = body.items;
    } else if (body && Array.isArray(body.data)) {
      items = body.data;
    } else if (body && Array.isArray(body.leads)) {
      items = body.leads;
    } else if (
      body &&
      typeof body === 'object' &&
      Object.keys(body).length > 0
    ) {
      items = [body];
    }

    if (!items || items.length === 0) {
      throw new BadRequestException('Items array is required for bulk import');
    }
    return this.service.bulkImport(items);
  }

  @ApiOperation({ summary: 'get-lead-by-id', operationId: 'get-lead-by-id' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'update-lead', operationId: 'update-lead' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLeadDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'delete-lead', operationId: 'delete-lead' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
