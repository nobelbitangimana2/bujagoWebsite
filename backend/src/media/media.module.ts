import { Module } from '@nestjs/common';
import { ImageKitService } from './imagekit.service.js';
import { MediaController } from './media.controller.js';
import { MediaService } from './media.service.js';

@Module({
  controllers: [MediaController],
  providers: [ImageKitService, MediaService],
})
export class MediaModule {}
