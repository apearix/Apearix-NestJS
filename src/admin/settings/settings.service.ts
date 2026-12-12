import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteSetting } from '../../entities';
import { UpdateSettingsDto } from './dto/update-settings.dto';

const SITE_SETTINGS_KEY = 'site';

export const DEFAULT_SITE_SETTINGS = {
  site_name: 'Apearix',
  tagline: 'Next-Gen Digital & Cloud Solutions',
  short_description:
    'Engineering Intelligence. Building extraordinary digital experiences, intelligent automated systems, and enterprise cloud solutions.',
  contact_email: 'contact@apearix.com',
  contact_phone: '+91 72411 31839',
  logo_url: '/logo.png',
  social_links: {
    linkedin: 'https://www.linkedin.com/company/apearix/',
    github: 'https://github.com/apearix',
    twitter: 'https://x.com/apearix',
    instagram: 'https://www.instagram.com/apearix/',
    facebook: 'https://www.facebook.com/apearix',
  },
  seo: {
    default_meta_title: 'Apearix - Modern Digital Platform',
    default_meta_description:
      'Enterprise solutions, blogs, products, and digital services by Apearix.',
  },
  maintenance_mode: false,
};

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SiteSetting)
    private readonly repo: Repository<SiteSetting>,
  ) {}

  private mergeWithDefaults(stored?: Record<string, any>) {
    const src = stored || {};
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...src,
      social_links: {
        ...DEFAULT_SITE_SETTINGS.social_links,
        ...(src.social_links || {}),
      },
      seo: {
        ...DEFAULT_SITE_SETTINGS.seo,
        ...(src.seo || {}),
      },
    };
  }

  async getSettings() {
    let record = await this.repo.findOne({
      where: { key: SITE_SETTINGS_KEY },
    });

    if (!record) {
      record = this.repo.create({
        key: SITE_SETTINGS_KEY,
        data: DEFAULT_SITE_SETTINGS,
      });
      await this.repo.save(record);
    }

    return {
      success: true,
      data: this.mergeWithDefaults(record.data),
    };
  }

  async updateSettings(dto: UpdateSettingsDto) {
    let record = await this.repo.findOne({
      where: { key: SITE_SETTINGS_KEY },
    });

    const current = this.mergeWithDefaults(record?.data);
    const nextData = {
      ...current,
      ...dto,
      social_links: {
        ...current.social_links,
        ...(dto.social_links || {}),
      },
      seo: {
        ...current.seo,
        ...(dto.seo || {}),
      },
    };

    if (!record) {
      record = this.repo.create({
        key: SITE_SETTINGS_KEY,
        data: nextData,
      });
    } else {
      record.data = nextData;
    }

    await this.repo.save(record);

    return {
      success: true,
      message: 'Settings updated successfully',
      data: nextData,
    };
  }
}
