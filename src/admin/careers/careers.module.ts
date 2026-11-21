import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Job, JobApplication } from '../../entities';
import { CareersController } from './careers.controller';
import { CareersService } from './careers.service';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';

@Module({
  imports: [TypeOrmModule.forFeature([Job, JobApplication])],
  controllers: [ApplicationsController, CareersController],
  providers: [CareersService, ApplicationsService],
  exports: [CareersService, ApplicationsService],
})
export class CareersModule {}
