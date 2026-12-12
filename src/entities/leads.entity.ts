import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  PROPOSAL_SENT = 'proposal_sent',
  WON = 'won',
  LOST = 'lost',
  SPAM = 'spam',
}

export enum LeadPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum LeadSource {
  CONTACT_FORM = 'contact_form',
  MANUAL = 'manual',
  IMPORT = 'import',
  REFERRAL = 'referral',
}

@Entity('leads')
export class Lead extends BaseEntity {
  @Column({ name: 'full_name', length: 160 })
  full_name: string;

  @Index()
  @Column({ length: 180 })
  email: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  company: string | null;

  @Index()
  @Column({ type: 'varchar', length: 160, default: 'Other' })
  service: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  budget: string | null;

  @Column({ type: 'text' })
  message: string;

  @Index()
  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.NEW,
  })
  status: LeadStatus;

  @Index()
  @Column({
    type: 'enum',
    enum: LeadPriority,
    default: LeadPriority.MEDIUM,
  })
  priority: LeadPriority;

  @Column({
    type: 'enum',
    enum: LeadSource,
    default: LeadSource.CONTACT_FORM,
  })
  source: LeadSource;

  @Column({ type: 'varchar', name: 'source_page', length: 255, nullable: true })
  source_page: string | null;

  @Index()
  @Column({ name: 'is_starred', default: false })
  is_starred: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'follow_up_at', type: 'timestamp', nullable: true })
  follow_up_at: Date | null;

  @Index()
  @Column({ type: 'uuid', name: 'assigned_to_id', nullable: true })
  assigned_to_id: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'assigned_to_id' })
  assigned_to: User | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;
}
