import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Blog, Category, Project, ServiceEntity, Faq, Lead, LeadStatus } from '../../entities';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Blog) private blogRepo: Repository<Blog>,
    @InjectRepository(Category) private categoryRepo: Repository<Category>,
    @InjectRepository(Project) private projectRepo: Repository<Project>,
    @InjectRepository(ServiceEntity) private serviceRepo: Repository<ServiceEntity>,
    @InjectRepository(Faq) private faqRepo: Repository<Faq>,
    @InjectRepository(Lead) private leadRepo: Repository<Lead>,
  ) {}

  async getDashboardOverview() {
    const [totalBlogs, totalCategories, totalProjects, totalServices, totalFaqs, totalLeads, newLeads] = await Promise.all([
      this.blogRepo.count(),
      this.categoryRepo.count(),
      this.projectRepo.count(),
      this.serviceRepo.count(),
      this.faqRepo.count(),
      this.leadRepo.count(),
      this.leadRepo.count({ where: { status: LeadStatus.NEW } }),
    ]);

    return {
      success: true,
      data: {
        totalBlogs,
        totalCategories,
        totalProjects,
        totalProducts: totalProjects,
        totalServices,
        totalFaqs,
        totalLeads,
        newLeads,
      },
    };
  }
}
