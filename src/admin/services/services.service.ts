import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Category, ServiceEntity } from '../../entities';
import { CreateServiceEntityDto } from './dto/create-services.dto';
import { UpdateServiceEntityDto } from './dto/update-services.dto';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(ServiceEntity)
    private readonly repo: Repository<ServiceEntity>,
  ) {}

  private generateSlug(title: string): string {
    return title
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
    const clean = baseSlug || 'service';
    const existing = await this.repo.findOne({
      where: { slug: clean },
      withDeleted: true,
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return clean;
    }
    throw new ConflictException(
      `A service with slug "${clean}" already exists.`,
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

  private normalizeStringArray(arr?: unknown): string[] {
    if (!Array.isArray(arr)) return [];
    return arr.map((v) => String(v).trim()).filter(Boolean);
  }

  async create(dto: CreateServiceEntityDto) {
    const rawSlug =
      dto.slug && dto.slug.trim()
        ? dto.slug.trim()
        : this.generateSlug(dto.title);
    const slug = await this.ensureUniqueSlug(rawSlug);
    const category_id = await this.resolveCategoryId(dto.category_id);
    const is_active =
      dto.is_active !== undefined
        ? dto.is_active
        : dto.isActive !== undefined
          ? dto.isActive
          : true;

    const service = this.repo.create({
      title: dto.title.trim(),
      slug,
      is_manual_slug: dto.is_manual_slug ?? false,
      badge: dto.badge ?? '',
      tagline: dto.tagline ?? '',
      excerpt: dto.excerpt ?? '',
      description: dto.description ?? '',
      icon: dto.icon && dto.icon.trim() ? dto.icon.trim() : 'Layers',
      featured_image: dto.featured_image ?? '',
      featured: dto.featured ?? false,
      order: dto.order ?? 0,
      metrics_stat: dto.metrics_stat ?? '',
      metrics_label: dto.metrics_label ?? '',
      deliverables: this.normalizeStringArray(dto.deliverables),
      sub_capabilities: Array.isArray(dto.sub_capabilities)
        ? dto.sub_capabilities
        : [],
      tech_stack: this.normalizeStringArray(dto.tech_stack),
      process: Array.isArray(dto.process) ? dto.process : [],
      faqs: Array.isArray(dto.faqs) ? dto.faqs : [],
      is_active,
      category_id,
      meta_title: dto.meta_title ?? dto.seo?.meta_title ?? '',
      meta_description:
        dto.meta_description ?? dto.seo?.meta_description ?? '',
      canonical_url: dto.canonical_url ?? dto.seo?.canonical_url ?? '',
    });

    const saved = await this.repo.save(service);
    return await this.findOne(saved.id);
  }

  async findAll(query?: {
    search?: string;
    category?: string;
    is_active?: string;
  }) {
    const qb = this.repo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.category', 'category')
      .orderBy('service.order', 'ASC')
      .addOrderBy('service.created_at', 'DESC');

    if (query?.is_active === 'true' || query?.is_active === 'false') {
      qb.andWhere('service.is_active = :isActive', {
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
        qb.andWhere('service.category_id = :catId', { catId: cat });
      } else {
        qb.andWhere('LOWER(category.slug) = LOWER(:catSlug)', { catSlug: cat });
      }
    }

    if (query?.search && query.search.trim()) {
      const s = `%${query.search.trim()}%`;
      qb.andWhere(
        '(service.title ILIKE :s OR service.slug ILIKE :s OR service.tagline ILIKE :s OR service.excerpt ILIKE :s)',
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
    if (!item) throw new NotFoundException('Service not found');
    return item;
  }

  async update(id: string, dto: UpdateServiceEntityDto) {
    const item = await this.findOne(id);

    if (dto.slug !== undefined && dto.slug.trim()) {
      item.slug = await this.ensureUniqueSlug(dto.slug.trim(), id);
    } else if (dto.title && !item.slug) {
      item.slug = await this.ensureUniqueSlug(
        this.generateSlug(dto.title),
        id,
      );
    }

    if (dto.title !== undefined) item.title = dto.title.trim();
    if (dto.is_manual_slug !== undefined) {
      item.is_manual_slug = dto.is_manual_slug;
    }
    if (dto.badge !== undefined) item.badge = dto.badge;
    if (dto.tagline !== undefined) item.tagline = dto.tagline;
    if (dto.excerpt !== undefined) item.excerpt = dto.excerpt;
    if (dto.description !== undefined) item.description = dto.description;
    if (dto.icon !== undefined) {
      item.icon = dto.icon.trim() || 'Layers';
    }
    if (dto.featured_image !== undefined) {
      item.featured_image = dto.featured_image;
    }
    if (dto.featured !== undefined) item.featured = dto.featured;
    if (dto.order !== undefined) item.order = dto.order;
    if (dto.metrics_stat !== undefined) item.metrics_stat = dto.metrics_stat;
    if (dto.metrics_label !== undefined) item.metrics_label = dto.metrics_label;
    if (dto.deliverables !== undefined) {
      item.deliverables = this.normalizeStringArray(dto.deliverables);
    }
    if (dto.sub_capabilities !== undefined) {
      item.sub_capabilities = dto.sub_capabilities;
    }
    if (dto.tech_stack !== undefined) {
      item.tech_stack = this.normalizeStringArray(dto.tech_stack);
    }
    if (dto.process !== undefined) item.process = dto.process;
    if (dto.faqs !== undefined) item.faqs = dto.faqs;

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

  async bulkImport(items: CreateServiceEntityDto[]) {
    const created: ServiceEntity[] = [];
    for (const raw of items) {
      const baseSlug =
        raw.slug && raw.slug.trim()
          ? raw.slug.trim()
          : this.generateSlug(raw.title || 'service');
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
