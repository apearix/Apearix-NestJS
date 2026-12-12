import { Body, Controller, Headers, Ip, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SubmitLeadDto } from './dto/submit-lead.dto';
import { SiteLeadsService } from './leads.service';

@ApiTags('Site - Leads')
@Controller('api/v1/leads')
export class SiteLeadsController {
  constructor(private readonly service: SiteLeadsService) {}

  @ApiOperation({
    summary: 'site-submit-lead',
    operationId: 'site-submit-lead',
    description: 'Submit a new contact / project inquiry lead from public site',
  })
  @Post()
  submit(
    @Body() dto: SubmitLeadDto,
    @Ip() ip?: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.service.submit(dto, { ip, userAgent });
  }
}
