import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { CreateSocialLinkDto } from './dto/create-social-link.dto.js';
import { UpdateSocialLinkDto } from './dto/update-social-link.dto.js';
import { SocialLinksService } from './social-links.service.js';

@ApiTags('social-links')
@Controller('social-links')
export class SocialLinksController {
  constructor(private readonly socialLinks: SocialLinksService) {}

  @Get()
  list() {
    return this.socialLinks.list();
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  create(@Body() dto: CreateSocialLinkDto) {
    return this.socialLinks.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateSocialLinkDto,
  ) {
    return this.socialLinks.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.socialLinks.remove(id);
  }
}
