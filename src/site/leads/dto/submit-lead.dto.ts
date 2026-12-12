import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

const trimOptional = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || undefined : value;

export class SubmitLeadDto {
  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(160)
  fullName?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(160)
  full_name?: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @MaxLength(180)
  email: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(160)
  company?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(160)
  service?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(120)
  budget?: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(5000)
  message: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(255)
  source_page?: string;

  // Invisible honeypot field for bot filtering
  @IsOptional()
  @IsString()
  website?: string;
}
