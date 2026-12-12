import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class ServiceSeoDto {
  @IsOptional()
  @IsString()
  meta_title?: string;

  @IsOptional()
  @IsString()
  meta_description?: string;

  @IsOptional()
  @IsString()
  canonical_url?: string;
}

export class ServiceSubCapabilityDto {
  @IsString()
  title: string;

  @IsString()
  description: string;
}

export class ServiceProcessStepDto {
  @IsString()
  step: string;

  @IsString()
  title: string;

  @IsString()
  description: string;
}

export class ServiceFaqDto {
  @IsString()
  question: string;

  @IsString()
  answer: string;
}

const emptyStringToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : value;

export class CreateServiceEntityDto {
  @IsNotEmpty({ message: 'Service title is required' })
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsBoolean()
  is_manual_slug?: boolean;

  @IsOptional()
  @IsString()
  badge?: string;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsOptional()
  @IsString()
  excerpt?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  featured_image?: string;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined ? 0 : Number(value),
  )
  @IsInt()
  order?: number;

  @IsOptional()
  @IsString()
  metrics_stat?: string;

  @IsOptional()
  @IsString()
  metrics_label?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  deliverables?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceSubCapabilityDto)
  sub_capabilities?: ServiceSubCapabilityDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tech_stack?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceProcessStepDto)
  process?: ServiceProcessStepDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceFaqDto)
  faqs?: ServiceFaqDto[];

  @IsOptional()
  @Transform(emptyStringToNull)
  @IsUUID('4', { message: 'category_id must be a valid UUID' })
  category_id?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  meta_title?: string;

  @IsOptional()
  @IsString()
  meta_description?: string;

  @IsOptional()
  @IsString()
  canonical_url?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ServiceSeoDto)
  seo?: ServiceSeoDto;
}
