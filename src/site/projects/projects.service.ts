import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project, ProjectType } from '../../entities';

@Injectable()
export class SiteProjectsService {
  constructor(
    @InjectRepository(Project) private readonly repo: Repository<Project>,
  ) {}

  private isValidUuid(str: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      str,
    );
  }

  async findAllActive(query: {
    search?: string;
    category?: string;
    project_type?: string;
  }) {
    const qb = this.repo
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.category', 'category')
      .where('project.is_active = :isActive', { isActive: true })
      .orderBy('project.order', 'ASC')
      .addOrderBy('project.created_at', 'DESC');

    if (query.project_type && query.project_type.trim()) {
      const parsedType = Number(query.project_type.trim());
      if (
        parsedType === ProjectType.APEARIX_PRODUCT ||
        parsedType === ProjectType.CLIENT_PROJECT
      ) {
        qb.andWhere('project.project_type = :projectType', {
          projectType: parsedType,
        });
      }
    }

    if (query.search && query.search.trim()) {
      const s = `%${query.search.trim()}%`;
      qb.andWhere(
        '(project.name ILIKE :s OR project.tagline ILIKE :s OR project.description ILIKE :s OR project.industry ILIKE :s)',
        { s },
      );
    }

    if (query.category && query.category.trim()) {
      const cat = query.category.trim();
      if (this.isValidUuid(cat)) {
        qb.andWhere('project.category_id = :catId', { catId: cat });
      } else {
        qb.andWhere('LOWER(category.slug) = LOWER(:catSlug)', { catSlug: cat });
      }
    }

    return await qb.getMany();
  }

  async findOneActive(idOrSlug: string) {
    const isUuid = this.isValidUuid(idOrSlug);
    const whereCondition = isUuid
      ? [
          { id: idOrSlug, is_active: true },
          { slug: idOrSlug, is_active: true },
        ]
      : { slug: idOrSlug, is_active: true };

    const item = await this.repo.findOne({
      where: whereCondition,
      relations: { category: true },
    });

    if (!item) {
      throw new NotFoundException('Project not found');
    }
    return item;
  }
}
