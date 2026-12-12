import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project, ProjectType, ServiceEntity } from '../../entities';
import { SettingsService as AdminSettingsService } from '../../admin/settings/settings.service';

@Injectable()
export class SiteSettingsService {
  constructor(
    private readonly adminSettingsService: AdminSettingsService,
    @InjectRepository(ServiceEntity)
    private readonly servicesRepo: Repository<ServiceEntity>,
    @InjectRepository(Project)
    private readonly projectsRepo: Repository<Project>,
  ) {}

  async getPublicSettings() {
    const [res, rawServices, rawProducts] = await Promise.all([
      this.adminSettingsService.getSettings(),
      this.servicesRepo.find({
        where: { is_active: true },
        select: { title: true, slug: true },
        order: { order: 'ASC', created_at: 'DESC' },
      }),
      this.projectsRepo.find({
        where: {
          is_active: true,
          project_type: ProjectType.APEARIX_PRODUCT,
        },
        select: { name: true, slug: true },
        order: { order: 'ASC', created_at: 'DESC' },
      }),
    ]);

    const {
      site_name,
      tagline,
      short_description,
      contact_email,
      contact_phone,
      logo_url,
      social_links,
      seo,
      maintenance_mode,
    } = res.data || {};

    return {
      success: true,
      data: {
        site_name,
        tagline,
        short_description,
        contact_email,
        contact_phone,
        logo_url,
        social_links,
        seo,
        maintenance_mode,
        services: rawServices.map((s) => ({ name: s.title, slug: s.slug })),
        products: rawProducts.map((p) => ({ name: p.name, slug: p.slug })),
      },
    };
  }
}
