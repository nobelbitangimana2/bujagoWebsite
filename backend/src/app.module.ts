import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppLinksModule } from './app-links/app-links.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ContactInfoModule } from './contact-info/contact-info.module.js';
import { ContentModule } from './content/content.module.js';
import { FaqModule } from './faq/faq.module.js';
import { HealthController } from './health/health.controller.js';
import { InfrastructureModule } from './common/infrastructure.module.js';
import { MediaModule } from './media/media.module.js';
import { MessagesModule } from './messages/messages.module.js';
import { SocialLinksModule } from './social-links/social-links.module.js';
import { StatsModule } from './stats/stats.module.js';
import { SupabaseModule } from './supabase/supabase.module.js';
import { UsersModule } from './users/users.module.js';
import { environmentSchema } from './config/environment.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: environmentSchema,
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    InfrastructureModule,
    SupabaseModule,
    AuthModule,
    ContentModule,
    FaqModule,
    StatsModule,
    ContactInfoModule,
    SocialLinksModule,
    AppLinksModule,
    MediaModule,
    MessagesModule,
    UsersModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
