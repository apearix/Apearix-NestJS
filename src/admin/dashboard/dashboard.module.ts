import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Blog, Category, Project, ServiceEntity, Faq, Lead } from '../../entities';

@Module({
  imports: [TypeOrmModule.forFeature([Blog, Category, Project, ServiceEntity, Faq, Lead])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
