import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TrimString } from '../../common/trim-string.decorator.js';

export class UpdateFaqDto {
  @IsOptional()
  @TrimString()
  @IsString()
  @MinLength(2)
  @MaxLength(500)
  question_en?: string;

  @IsOptional()
  @TrimString()
  @IsString()
  @MinLength(2)
  @MaxLength(500)
  question_fr?: string;

  @IsOptional()
  @TrimString()
  @IsString()
  @MinLength(2)
  @MaxLength(3000)
  answer_en?: string;

  @IsOptional()
  @TrimString()
  @IsString()
  @MinLength(2)
  @MaxLength(3000)
  answer_fr?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000)
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_published?: boolean;
}
