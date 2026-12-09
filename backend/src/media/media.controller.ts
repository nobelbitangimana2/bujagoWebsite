import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { CreateMediaDto } from './dto/create-media.dto.js';
import { ImageKitService } from './imagekit.service.js';
import { MediaService } from './media.service.js';

@ApiTags('media')
@Controller('media')
export class MediaController {
  constructor(
    private readonly media: MediaService,
    private readonly imagekit: ImageKitService,
  ) {}

  @Get('imagekit-auth')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  getImageKitAuthentication() {
    return this.imagekit.getUploadAuthentication();
  }

  @Get()
  list() {
    return this.media.list();
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  saveMetadata(@Body() dto: CreateMediaDto) {
    return this.media.saveMetadata(dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.media.remove(id);
  }
}
