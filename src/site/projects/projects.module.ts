import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from '../../entities';
import { SiteProjectsController } from './projects.controller';
import { SiteProjectsService } from './projects.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project])],
  controllers: [SiteProjectsController],
  providers: [SiteProjectsService],
})
export class SiteProjectsModule {}
