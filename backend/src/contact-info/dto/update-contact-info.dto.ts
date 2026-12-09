import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { IsStringRecord } from '../../common/is-string-record.decorator.js';

export class UpdateContactInfoDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  phone_numbers: string[] = [];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(254, { each: true })
  emails: string[] = [];

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  address_en = '';

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  address_fr = '';

  @IsOptional()
  @IsString()
  @MaxLength(64)
  whatsapp = '';

  @IsOptional()
  @IsObject()
  @IsStringRecord()
  working_hours_en: Record<string, string> = {};

  @IsOptional()
  @IsObject()
  @IsStringRecord()
  working_hours_fr: Record<string, string> = {};

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  map_embed_url = '';
}
