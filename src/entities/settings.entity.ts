import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity('settings')
export class SiteSetting extends BaseEntity {
  @Column({ unique: true, length: 64 })
  key: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  data: Record<string, any>;
}
