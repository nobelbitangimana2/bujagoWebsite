import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import ImageKit from '@imagekit/nodejs';

@Injectable()
export class ImageKitService {
  private readonly logger = new Logger(ImageKitService.name);
  private readonly imagekit: ImageKit;

  constructor(config: ConfigService) {
    this.imagekit = new ImageKit({
      privateKey: config.getOrThrow<string>('IMAGEKIT_PRIVATE_KEY'),
      maxRetries: 1,
      timeout: 10_000,
    });
  }

  getUploadAuthentication() {
    return this.imagekit.helper.getAuthenticationParameters();
  }

  async deleteFile(fileId: string): Promise<void> {
    try {
      await this.imagekit.files.delete(fileId);
    } catch {
      this.logger.error('ImageKit file deletion failed.');
      throw new ServiceUnavailableException(
        'ImageKit could not delete the media file.',
      );
    }
  }
}
