import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { LeadPriority, LeadSource, LeadStatus } from '../../../entities/leads.entity';

const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : value;

export class CreateLeadDto {
  @IsNotEmpty({ message: 'Full name is required' })
  @IsString()
  @MaxLength(160)
  full_name: string;

  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Valid email is required' })
  @MaxLength(180)
  email: string;

  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  @MaxLength(160)
  company?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  service?: string;

  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  @MaxLength(120)
  budget?: string | null;

  @IsNotEmpty({ message: 'Message is required' })
  @IsString()
  message: string;

  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;

  @IsOptional()
  @IsEnum(LeadPriority)
  priority?: LeadPriority;

  @IsOptional()
  @IsEnum(LeadSource)
  source?: LeadSource;

  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  @MaxLength(255)
  source_page?: string | null;

  @IsOptional()
  @IsBoolean()
  is_starred?: boolean;

  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  notes?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  follow_up_at?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @IsUUID('4', { message: 'assigned_to_id must be a valid UUID' })
  assigned_to_id?: string | null;
}
