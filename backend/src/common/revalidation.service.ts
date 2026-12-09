import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type SiteLocale = 'en' | 'fr';

@Injectable()
export class RevalidationService {
  private readonly logger = new Logger(RevalidationService.name);

  constructor(private readonly config: ConfigService) {}

  async revalidatePublic(locale?: SiteLocale): Promise<void> {
    const frontendUrl = this.config.getOrThrow<string>('FRONTEND_URL');
    const secret = this.config.getOrThrow<string>('REVALIDATE_SECRET');
    const tags = locale
      ? ['bujago-public', `bujago-public-${locale}`]
      : ['bujago-public', 'bujago-public-en', 'bujago-public-fr'];

    let response: Response;
    try {
      response = await fetch(new URL('/api/revalidate', frontendUrl), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-secret': secret,
        },
        body: JSON.stringify({ tags }),
        signal: AbortSignal.timeout(5_000),
      });
    } catch {
      this.logger.error('Frontend cache revalidation request failed.');
      throw new ServiceUnavailableException(
        'The update was saved, but the public cache could not be refreshed.',
      );
    }

    if (!response.ok) {
      this.logger.error(
        `Frontend cache revalidation returned HTTP ${response.status}.`,
      );
      throw new ServiceUnavailableException(
        'The update was saved, but the public cache could not be refreshed.',
      );
    }
  }
}
