import { Module } from '@nestjs/common';
import { SocialLinksController } from './social-links.controller.js';
import { SocialLinksService } from './social-links.service.js';

@Module({
  controllers: [SocialLinksController],
  providers: [SocialLinksService],
})
export class SocialLinksModule {}
