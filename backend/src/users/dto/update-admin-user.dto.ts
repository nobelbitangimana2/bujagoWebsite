import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TrimString } from '../../common/trim-string.decorator.js';

export class UpdateAdminUserDto {
  @TrimString()
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string;

  @TrimString()
  @IsOptional()
  @IsString()
  @MaxLength(150)
  fullName?: string;

  @IsOptional()
  @IsIn(['super_admin', 'editor'])
  role?: 'super_admin' | 'editor';

  @IsOptional()
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password?: string;
}
