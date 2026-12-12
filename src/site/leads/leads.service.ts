import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Lead,
  LeadPriority,
  LeadSource,
  LeadStatus,
  NotificationCategory,
  NotificationPriority,
} from '../../entities';
import { NotificationsService } from '../../admin/notifications/notifications.service';
import { SubmitLeadDto } from './dto/submit-lead.dto';

@Injectable()
export class SiteLeadsService {
  private readonly logger = new Logger(SiteLeadsService.name);

  constructor(
    @InjectRepository(Lead) private readonly repo: Repository<Lead>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async submit(
    dto: SubmitLeadDto,
    context?: { ip?: string; userAgent?: string },
  ) {
    // Silent drop if honeypot field is filled by a bot
    if (dto.website && dto.website.trim().length > 0) {
      return {
        success: true,
        message: 'Your inquiry has been received.',
      };
    }

    const fullName = (dto.fullName || dto.full_name || '').trim();
    if (!fullName) {
      throw new BadRequestException('Full name is required');
    }
    if (!dto.message || !dto.message.trim()) {
      throw new BadRequestException('Project description is required');
    }

    const serviceName = dto.service?.trim() || 'Other';

    const lead = this.repo.create({
      full_name: fullName,
      email: dto.email,
      phone: dto.phone || null,
      company: dto.company || null,
      service: serviceName,
      budget: dto.budget || null,
      message: dto.message.trim(),
      status: LeadStatus.NEW,
      priority: LeadPriority.MEDIUM,
      source: LeadSource.CONTACT_FORM,
      source_page: dto.source_page || '/contact',
      is_starred: false,
      metadata: {
        ...(context?.ip ? { ip: context.ip } : {}),
        ...(context?.userAgent ? { userAgent: context.userAgent } : {}),
      },
    });

    const saved = await this.repo.save(lead);

    // Non-blocking real-time notification to admin
    try {
      await this.notificationsService.createNotification({
        targetRole: 'admin',
        title: `New Lead: ${saved.full_name}`,
        category: NotificationCategory.ACTIVITY,
        priority: NotificationPriority.HIGH,
        action: 'submitted an inquiry for',
        target: saved.service,
        targetUrl: '/admin/leads',
        snippet:
          saved.message.length > 140
            ? `${saved.message.slice(0, 140)}...`
            : saved.message,
        actor: {
          name: saved.full_name,
          initials: saved.full_name
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          role: saved.company || saved.email,
        },
        cta: {
          label: 'View Lead',
          href: '/admin/leads',
          variant: 'primary',
        },
        metadata: {
          leadId: saved.id,
          service: saved.service,
          budget: saved.budget,
        },
      });
    } catch (err) {
      this.logger.warn(
        `Failed to emit admin notification for lead ${saved.id}: ${err}`,
      );
    }

    return {
      success: true,
      message:
        'Your inquiry has been sent. We will respond within 24 hours.',
      data: {
        id: saved.id,
      },
    };
  }
}
