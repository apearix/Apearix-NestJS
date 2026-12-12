import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Category } from './categories.entity';

export enum ProjectType {
  APEARIX_PRODUCT = 'Apearix Product',
  CLIENT_PROJECT = 'Client Project',
}

export enum ProjectDeploymentStatus {
  LIVE = 'Live',
  IN_PRODUCTION = 'In Production',
  INTERNAL_PRODUCT = 'Internal Product',
}

@Entity('projects')
export class Project extends BaseEntity {
  @Column({ length: 200 })
  name: string;

  @Index()
  @Column({ length: 220, unique: true })
  slug: string;

  @Column({ name: 'is_manual_slug', default: false })
  is_manual_slug: boolean;

  @Column({
    type: 'enum',
    enum: ProjectType,
    name: 'project_type',
    default: ProjectType.APEARIX_PRODUCT,
  })
  project_type: ProjectType;

  @Column({ length: 350, nullable: true })
  tagline: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 120, nullable: true })
  industry: string;

  @Column({ type: 'jsonb', name: 'tech_stack', default: () => "'[]'" })
  tech_stack: string[];

  @Column({ name: 'impact_metric', length: 160, nullable: true })
  impact_metric: string;

  @Column({
    type: 'enum',
    enum: ProjectDeploymentStatus,
    name: 'deployment_status',
    default: ProjectDeploymentStatus.LIVE,
  })
  deployment_status: ProjectDeploymentStatus;

  @Column({ name: 'live_url', length: 500, nullable: true })
  live_url: string;

  @Column({ name: 'client_name', length: 160, nullable: true })
  client_name: string;

  @Column({ default: false })
  featured: boolean;

  // Commercial / Product Fields (optional for client projects)
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  price: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    name: 'compare_at_price',
    nullable: true,
  })
  compare_at_price: number | null;

  @Column({ length: 100, nullable: true })
  sku: string;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ type: 'text', name: 'image_or_thumbnail', nullable: true })
  image_or_thumbnail: string;

  @Column({ type: 'int', default: 0 })
  order: number;

  @Index()
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  // Category Link
  @Index()
  @Column({ type: 'uuid', name: 'category_id', nullable: true })
  category_id: string | null;

  @ManyToOne(() => Category, (category) => category.projects, {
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
