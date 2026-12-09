import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TrimString } from '../../common/trim-string.decorator.js';

export class CreateContactMessageDto {
  @TrimString()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @TrimString()
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @TrimString()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone = '';

  @TrimString()
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  message!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  website?: string;
}
