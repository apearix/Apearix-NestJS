import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsModule } from '../../admin/notifications/notifications.module';
import { Lead } from '../../entities';
import { SiteLeadsController } from './leads.controller';
import { SiteLeadsService } from './leads.service';

@Module({
  imports: [TypeOrmModule.forFeature([Lead]), NotificationsModule],
  controllers: [SiteLeadsController],
  providers: [SiteLeadsService],
})
export class SiteLeadsModule {}
