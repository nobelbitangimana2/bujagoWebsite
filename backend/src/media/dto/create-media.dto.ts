import {
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { MediaUsage } from '../media-usage.enum.js';
import { TrimString } from '../../common/trim-string.decorator.js';

export class CreateMediaDto {
  @TrimString()
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  imagekit_file_id: string;

  @TrimString()
  @IsUrl({ require_protocol: true })
  @MaxLength(2048)
  url: string;

  @TrimString()
  @IsString()
  @MinLength(1)
  @MaxLength(2048)
  file_path: string;

  @TrimString()
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  name: string;

  @IsOptional()
  @TrimString()
  @IsString()
  @MaxLength(300)
  alt_en = '';

  @IsOptional()
  @TrimString()
  @IsString()
  @MaxLength(300)
  alt_fr = '';

  @IsEnum(MediaUsage)
  usage: MediaUsage;
}
