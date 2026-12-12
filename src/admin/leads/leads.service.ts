import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  Lead,
  LeadPriority,
  LeadSource,
  LeadStatus,
  User,
} from '../../entities';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead) private readonly repo: Repository<Lead>,
  ) {}

  private sanitizeUser(lead: Lead): any {
    if (lead && lead.assigned_to) {
      const { password: _password, ...safeUser } = lead.assigned_to as any;
      return { ...lead, assigned_to: safeUser };
    }
    return lead;
  }

  private async resolveAssignedToId(
    userId?: string | null,
  ): Promise<string | null> {
    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      return null;
    }
    const trimmed = userId.trim();
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        trimmed,
      );
    if (!isUuid) return null;

    const exists = await this.repo.manager
      .getRepository(User)
      .findOne({ where: { id: trimmed }, select: { id: true } });
    return exists ? exists.id : null;
  }

  private parseFollowUpDate(raw?: string | null): Date | null {
    if (!raw || !raw.trim()) return null;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  async create(dto: CreateLeadDto) {
    const assigned_to_id = await this.resolveAssignedToId(dto.assigned_to_id);
    const lead = this.repo.create({
      full_name: dto.full_name.trim(),
      email: dto.email.trim().toLowerCase(),
      phone: dto.phone ?? null,
      company: dto.company ?? null,
      service: dto.service?.trim() || 'Other',
      budget: dto.budget ?? null,
      message: dto.message.trim(),
      status: dto.status ?? LeadStatus.NEW,
      priority: dto.priority ?? LeadPriority.MEDIUM,
      source: dto.source ?? LeadSource.MANUAL,
      source_page: dto.source_page ?? '/admin/leads',
      is_starred: dto.is_starred ?? false,
      notes: dto.notes ?? null,
      follow_up_at: this.parseFollowUpDate(dto.follow_up_at),
      assigned_to_id,
    });

    const saved = await this.repo.save(lead);
    return await this.findOne(saved.id);
  }

  async findAll(query?: {
    search?: string;
    status?: string;
    priority?: string;
    service?: string;
    is_starred?: string;
  }) {
    const qb = this.repo
      .createQueryBuilder('lead')
      .leftJoinAndSelect('lead.assigned_to', 'assigned_to')
      .orderBy('lead.is_starred', 'DESC')
      .addOrderBy('lead.created_at', 'DESC');

    if (query?.status && query.status !== 'all') {
      qb.andWhere('lead.status = :status', { status: query.status });
    }

    if (query?.priority && query.priority !== 'all') {
      qb.andWhere('lead.priority = :priority', { priority: query.priority });
    }

    if (query?.service && query.service !== 'all') {
      qb.andWhere('lead.service = :service', { service: query.service });
    }

    if (query?.is_starred === 'true') {
      qb.andWhere('lead.is_starred = :isStarred', { isStarred: true });
    }

    if (query?.search && query.search.trim()) {
      const s = `%${query.search.trim()}%`;
      qb.andWhere(
        '(lead.full_name ILIKE :s OR lead.email ILIKE :s OR lead.company ILIKE :s OR lead.service ILIKE :s OR lead.message ILIKE :s)',
        { s },
      );
    }

    const items = await qb.getMany();
    return items.map((item) => this.sanitizeUser(item));
  }

  async getStats() {
    const all = await this.repo.find({
      select: { id: true, status: true, is_starred: true },
    });

    return {
      total: all.length,
      new: all.filter((l) => l.status === LeadStatus.NEW).length,
      contacted: all.filter((l) => l.status === LeadStatus.CONTACTED).length,
      qualified: all.filter((l) => l.status === LeadStatus.QUALIFIED).length,
      proposal_sent: all.filter((l) => l.status === LeadStatus.PROPOSAL_SENT)
        .length,
      won: all.filter((l) => l.status === LeadStatus.WON).length,
      lost: all.filter((l) => l.status === LeadStatus.LOST).length,
      spam: all.filter((l) => l.status === LeadStatus.SPAM).length,
      starred: all.filter((l) => l.is_starred).length,
    };
  }

  async findOne(id: string) {
    const item = await this.repo.findOne({
      where: { id },
      relations: { assigned_to: true },
    });
    if (!item) throw new NotFoundException('Lead not found');
    return this.sanitizeUser(item);
  }

  async update(id: string, dto: UpdateLeadDto) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Lead not found');

    if (dto.full_name !== undefined) item.full_name = dto.full_name.trim();
    if (dto.email !== undefined) item.email = dto.email.trim().toLowerCase();
    if (dto.phone !== undefined) item.phone = dto.phone;
    if (dto.company !== undefined) item.company = dto.company;
    if (dto.service !== undefined) item.service = dto.service;
    if (dto.budget !== undefined) item.budget = dto.budget;
    if (dto.message !== undefined) item.message = dto.message.trim();
    if (dto.status !== undefined) item.status = dto.status;
    if (dto.priority !== undefined) item.priority = dto.priority;
    if (dto.source !== undefined) item.source = dto.source;
    if (dto.source_page !== undefined) item.source_page = dto.source_page;
    if (dto.is_starred !== undefined) item.is_starred = dto.is_starred;
    if (dto.notes !== undefined) item.notes = dto.notes;
    if (dto.follow_up_at !== undefined) {
      item.follow_up_at = this.parseFollowUpDate(dto.follow_up_at);
    }
    if (dto.assigned_to_id !== undefined) {
      item.assigned_to_id = await this.resolveAssignedToId(dto.assigned_to_id);
    }

    await this.repo.save(item);
    return await this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Lead not found');
    await this.repo.softRemove(item);
    return { success: true, message: 'Lead deleted successfully' };
  }

  async bulkStatus(ids: string[], status: LeadStatus) {
    if (!ids || ids.length === 0) {
      return { success: true, count: 0 };
    }
    const result = await this.repo.update({ id: In(ids) }, { status });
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

  async bulkImport(items: CreateLeadDto[]) {
    const created: any[] = [];
    for (const raw of items) {
      const saved = await this.create({
        ...raw,
        source: raw.source ?? LeadSource.IMPORT,
      });
      created.push(saved);
    }
    return { success: true, count: created.length, items: created };
  }
}
