import { IsIn, IsOptional } from 'class-validator';

export class ContentQueryDto {
  @IsOptional()
  @IsIn(['en', 'fr'])
  lang?: 'en' | 'fr';
}
