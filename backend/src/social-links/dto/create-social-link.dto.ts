import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TrimString } from '../../common/trim-string.decorator.js';

export class CreateSocialLinkDto {
  @TrimString()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  platform: string;

  @TrimString()
  @IsUrl({ require_protocol: true })
  @MaxLength(2048)
  url: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000)
  sort_order = 0;
}
