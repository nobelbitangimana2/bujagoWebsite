import { IsIn, IsObject } from 'class-validator';

export class UpdateContentDto {
  @IsIn(['en', 'fr'])
  lang: 'en' | 'fr';

  @IsObject()
  content: Record<string, unknown>;
}
