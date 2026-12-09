import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TrimString } from '../../common/trim-string.decorator.js';

export class CreateStatDto {
  @TrimString()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  label_en: string;

  @TrimString()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  label_fr: string;

  @IsInt()
  @Min(0)
  @Max(2_147_483_647)
  value: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000)
  sort_order = 0;
}
