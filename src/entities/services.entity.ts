import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Category } from './categories.entity';

export interface ServiceSubCapability {
  title: string;
  description: string;
}

export interface ServiceProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ServiceFAQ {
  question: string;
  answer: string;
}

@Entity('services')
export class ServiceEntity extends BaseEntity {
  @Column({ length: 150 })
  title: string;

  @Index()
  @Column({ length: 170, unique: true })
  slug: string;

  @Column({ name: 'is_manual_slug', default: false })
  is_manual_slug: boolean;

  @Column({ length: 160, nullable: true })
  badge: string;

  @Column({ length: 350, nullable: true })
  tagline: string;

  @Column({ type: 'text', nullable: true })
  excerpt: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 100, nullable: true, default: 'Layers' })
  icon: string;

  @Column({ type: 'text', name: 'featured_image', nullable: true })
  featured_image: string;

  @Column({ default: false })
  featured: boolean;

  @Column({ type: 'int', default: 0 })
  order: number;

  @Column({ name: 'metrics_stat', length: 120, nullable: true })
  metrics_stat: string;

  @Column({ name: 'metrics_label', length: 180, nullable: true })
  metrics_label: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  deliverables: string[];

  @Column({ type: 'jsonb', name: 'sub_capabilities', default: () => "'[]'" })
  sub_capabilities: ServiceSubCapability[];

  @Column({ type: 'jsonb', name: 'tech_stack', default: () => "'[]'" })
  tech_stack: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  process: ServiceProcessStep[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  faqs: ServiceFAQ[];

  @Index()
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  // Category Link
  @Index()
  @Column({ type: 'uuid', name: 'category_id', nullable: true })
  category_id: string | null;

  @ManyToOne(() => Category, (category) => category.services, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'category_id' })
  category: Category | null;

  // SEO Fields
  @Column({ name: 'meta_title', length: 100, nullable: true })
  meta_title: string;

  @Column({ name: 'meta_description', length: 255, nullable: true })
  meta_description: string;

  @Column({ name: 'canonical_url', length: 500, nullable: true })
  canonical_url: string;
}
