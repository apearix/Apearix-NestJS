import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project, ServiceEntity } from '../../entities';
import { SettingsModule as AdminSettingsModule } from '../../admin/settings/settings.module';
import { SiteSettingsController } from './settings.controller';
import { SiteSettingsService } from './settings.service';

@Module({
  imports: [
    AdminSettingsModule,
    TypeOrmModule.forFeature([ServiceEntity, Project]),
  ],
  controllers: [SiteSettingsController],
  providers: [SiteSettingsService],
})
export class SiteSettingsModule {}
