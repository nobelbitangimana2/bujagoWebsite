import { IsUrl, MaxLength } from 'class-validator';
import { TrimString } from '../../common/trim-string.decorator.js';

export class UpdateAppLinksDto {
  @TrimString()
  @IsUrl({ require_protocol: true })
  @MaxLength(2048)
  play_store_url: string;

  @TrimString()
  @IsUrl({ require_protocol: true })
  @MaxLength(2048)
  app_store_url: string;
}
