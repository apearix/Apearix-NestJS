import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  Category,
  Project,
  ProjectDeploymentStatus,
  ProjectType,
} from '../../entities';
import { CreateProjectDto } from './dto/create-projects.dto';
import { UpdateProjectDto } from './dto/update-projects.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private readonly repo: Repository<Project>,
  ) {}

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 220);
  }

  private async ensureUniqueSlug(
    baseSlug: string,
    excludeId?: string,
  ): Promise<string> {
    const clean = baseSlug || 'project';
    const existing = await this.repo.findOne({
      where: { slug: clean },
      withDeleted: true,
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return clean;
    }
    throw new ConflictException(
      `A project with slug "${clean}" already exists.`,
    );
  }

  private async resolveCategoryId(
    categoryId?: string | null,
  ): Promise<string | null> {
    if (!categoryId || typeof categoryId !== 'string') {
      return null;
    }
    const trimmed = categoryId.trim();
    if (!trimmed) {
      return null;
    }

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        trimmed,
      );
    if (isUuid) {
      const catExists = await this.repo.manager
        .getRepository(Category)
        .findOne({ where: { id: trimmed }, select: { id: true } });
      if (catExists) return catExists.id;
    }

    const catByName = await this.repo.manager
      .getRepository(Category)
      .findOne({
        where: [{ slug: trimmed }, { name: trimmed }],
        select: { id: true },
      });
    return catByName ? catByName.id : null;
  }

  private normalizeTechStack(techStack?: unknown): string[] {
    if (!Array.isArray(techStack)) return [];
    return techStack
      .map((t) => String(t).trim())
      .filter(Boolean);
  }

  async create(dto: CreateProjectDto) {
    const rawSlug =
      dto.slug && dto.slug.trim()
        ? dto.slug.trim()
        : this.generateSlug(dto.name);
    const slug = await this.ensureUniqueSlug(rawSlug);
    const category_id = await this.resolveCategoryId(dto.category_id);
    const is_active =
      dto.is_active !== undefined
        ? dto.is_active
        : dto.isActive !== undefined
          ? dto.isActive
          : true;

    const project = this.repo.create({
      name: dto.name.trim(),
      slug,
      is_manual_slug: dto.is_manual_slug ?? false,
      project_type: dto.project_type ?? ProjectType.APEARIX_PRODUCT,
      tagline: dto.tagline ?? '',
      description: dto.description ?? '',
      industry: dto.industry ?? '',
      tech_stack: this.normalizeTechStack(dto.tech_stack),
      impact_metric: dto.impact_metric ?? '',
      deployment_status:
        dto.deployment_status ?? ProjectDeploymentStatus.LIVE,
      live_url: dto.live_url ?? undefined,
      client_name: dto.client_name ?? undefined,
      featured: dto.featured ?? false,
      price: dto.price ?? 0,
      compare_at_price: dto.compare_at_price ?? null,
      sku: dto.sku ?? undefined,
      stock: dto.stock ?? 0,
      image_or_thumbnail: dto.image_or_thumbnail ?? '',
      order: dto.order ?? 0,
      is_active,
      category_id,
      meta_title: dto.meta_title ?? dto.seo?.meta_title ?? '',
      meta_description:
        dto.meta_description ?? dto.seo?.meta_description ?? '',
      canonical_url: dto.canonical_url ?? dto.seo?.canonical_url ?? '',
    });

    const saved = await this.repo.save(project);
    return await this.findOne(saved.id);
  }

  async findAll(query?: {
    search?: string;
    project_type?: string;
    category?: string;
    is_active?: string;
  }) {
    const qb = this.repo
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.category', 'category')
      .orderBy('project.order', 'ASC')
      .addOrderBy('project.created_at', 'DESC');

    if (query?.project_type && query.project_type !== 'all') {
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

    if (query?.is_active === 'true' || query?.is_active === 'false') {
      qb.andWhere('project.is_active = :isActive', {
        isActive: query.is_active === 'true',
      });
    }

    if (query?.category && query.category.trim()) {
      const cat = query.category.trim();
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          cat,
        );
      if (isUuid) {
        qb.andWhere('project.category_id = :catId', { catId: cat });
      } else {
        qb.andWhere('LOWER(category.slug) = LOWER(:catSlug)', { catSlug: cat });
      }
    }

    if (query?.search && query.search.trim()) {
      const s = `%${query.search.trim()}%`;
      qb.andWhere(
        '(project.name ILIKE :s OR project.slug ILIKE :s OR project.tagline ILIKE :s OR project.industry ILIKE :s OR project.sku ILIKE :s OR project.client_name ILIKE :s)',
        { s },
      );
    }

    return await qb.getMany();
  }

  async findOne(id: string) {
    const item = await this.repo.findOne({
      where: { id },
      relations: { category: true },
    });
    if (!item) throw new NotFoundException('Project not found');
    return item;
  }

  async update(id: string, dto: UpdateProjectDto) {
    const item = await this.findOne(id);

    if (dto.slug !== undefined && dto.slug.trim()) {
      item.slug = await this.ensureUniqueSlug(dto.slug.trim(), id);
    } else if (dto.name && !item.slug) {
      item.slug = await this.ensureUniqueSlug(this.generateSlug(dto.name), id);
    }

    if (dto.name !== undefined) item.name = dto.name.trim();
    if (dto.is_manual_slug !== undefined) {
      item.is_manual_slug = dto.is_manual_slug;
    }
    if (dto.project_type !== undefined) item.project_type = dto.project_type;
    if (dto.tagline !== undefined) item.tagline = dto.tagline;
    if (dto.description !== undefined) item.description = dto.description;
    if (dto.industry !== undefined) item.industry = dto.industry;
    if (dto.tech_stack !== undefined) {
      item.tech_stack = this.normalizeTechStack(dto.tech_stack);
    }
    if (dto.impact_metric !== undefined) item.impact_metric = dto.impact_metric;
    if (dto.deployment_status !== undefined) {
      item.deployment_status = dto.deployment_status;
    }
    if (dto.live_url !== undefined) item.live_url = dto.live_url ?? '';
    if (dto.client_name !== undefined) item.client_name = dto.client_name ?? '';
    if (dto.featured !== undefined) item.featured = dto.featured;
    if (dto.price !== undefined) item.price = dto.price;
    if (dto.compare_at_price !== undefined) {
      item.compare_at_price = dto.compare_at_price;
    }
    if (dto.sku !== undefined) item.sku = dto.sku ?? '';
    if (dto.stock !== undefined) item.stock = dto.stock;
    if (dto.image_or_thumbnail !== undefined) {
      item.image_or_thumbnail = dto.image_or_thumbnail;
    }
    if (dto.order !== undefined) item.order = dto.order;

    if (dto.is_active !== undefined) {
      item.is_active = dto.is_active;
    } else if (dto.isActive !== undefined) {
      item.is_active = dto.isActive;
    }

    if (dto.category_id !== undefined) {
      item.category_id = await this.resolveCategoryId(dto.category_id);
    }

    const metaTitle = dto.meta_title ?? dto.seo?.meta_title;
    if (metaTitle !== undefined) item.meta_title = metaTitle;

    const metaDescription =
      dto.meta_description ?? dto.seo?.meta_description;
    if (metaDescription !== undefined) item.meta_description = metaDescription;

    const canonicalUrl = dto.canonical_url ?? dto.seo?.canonical_url;
    if (canonicalUrl !== undefined) item.canonical_url = canonicalUrl;

    await this.repo.save(item);
    return await this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repo.softRemove(item);
    return { success: true, message: 'Deleted successfully' };
  }

  async bulkStatus(ids: string[], isActive: boolean) {
    if (!ids || ids.length === 0) {
      return { success: true, count: 0 };
    }
    const result = await this.repo.update(
      { id: In(ids) },
      { is_active: Boolean(isActive) },
    );
    return {
      success: true,
      count: result.affected ?? ids.length,
    };
  }

  async bulkDelete(ids: string[]) {
    if (!ids || ids.length === 0) {
      return { success: true, count: 0 };
    }
    const items = await this.repo.findBy({ id: In(ids) });
    if (items.length > 0) {
      await this.repo.softRemove(items);
    }
    return { success: true, count: items.length };
  }

  async bulkImport(items: CreateProjectDto[]) {
    const created: Project[] = [];
    for (const raw of items) {
      const baseSlug =
        raw.slug && raw.slug.trim()
          ? raw.slug.trim()
          : this.generateSlug(raw.name || 'project');
      let candidateSlug = baseSlug;
      let suffix = 1;
      while (
        await this.repo.findOne({
          where: { slug: candidateSlug },
          withDeleted: true,
          select: { id: true },
        })
      ) {
        candidateSlug = `${baseSlug}-${suffix++}`;
      }
      const saved = await this.create({
        ...raw,
        slug: candidateSlug,
      });
      created.push(saved);
    }
    return { success: true, count: created.length, items: created };
  }
}
