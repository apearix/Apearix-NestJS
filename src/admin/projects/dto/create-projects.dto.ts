import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  ProjectDeploymentStatus,
  ProjectType,
} from '../../../entities/projects.entity';

export class ProjectSeoDto {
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

const emptyStringToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : value;

const toOptionalNumber = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? value : num;
};

const toProjectType = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  if (value === 1 || value === '1' || value === 'Apearix Product') {
    return ProjectType.APEARIX_PRODUCT;
  }
  if (value === 2 || value === '2' || value === 'Client Project') {
    return ProjectType.CLIENT_PROJECT;
  }
  const num = Number(value);
  return Number.isNaN(num) ? value : num;
};

export class CreateProjectDto {
  @IsNotEmpty({ message: 'Project name is required' })
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsBoolean()
  is_manual_slug?: boolean;

  @IsOptional()
  @Transform(toProjectType)
  @IsIn([ProjectType.APEARIX_PRODUCT, ProjectType.CLIENT_PROJECT], {
    message:
      'project_type must be 1 (Apearix Product) or 2 (Client Project)',
  })
  project_type?: ProjectType;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tech_stack?: string[];

  @IsOptional()
  @IsString()
  impact_metric?: string;

  @IsOptional()
  @IsEnum(ProjectDeploymentStatus, {
    message:
      'deployment_status must be "Live", "In Production", or "Internal Product"',
  })
  deployment_status?: ProjectDeploymentStatus;

  @IsOptional()
  @Transform(emptyStringToNull)
  @IsString()
  live_url?: string | null;

  @IsOptional()
  @Transform(emptyStringToNull)
  @IsString()
  client_name?: string | null;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined ? 0 : Number(value),
  )
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @Transform(toOptionalNumber)
  @IsNumber()
  @Min(0)
  compare_at_price?: number | null;

  @IsOptional()
  @Transform(emptyStringToNull)
  @IsString()
  sku?: string | null;

  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined ? 0 : Number(value),
  )
  @IsInt()
  @Min(0)
  stock?: number;

  @IsOptional()
  @IsString()
  image_or_thumbnail?: string;

  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined ? 0 : Number(value),
  )
  @IsInt()
  order?: number;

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
  @Type(() => ProjectSeoDto)
  seo?: ProjectSeoDto;
}
