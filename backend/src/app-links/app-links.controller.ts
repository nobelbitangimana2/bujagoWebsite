import {
  Body,
  Controller,
  Get,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { UpdateAppLinksDto } from './dto/update-app-links.dto.js';
import { AppLinksService } from './app-links.service.js';

@ApiTags('app-links')
@Controller('app-links')
export class AppLinksController {
  constructor(private readonly appLinks: AppLinksService) {}

  @Get()
  get() {
    return this.appLinks.get();
  }

  @Put()
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  update(@Body() dto: UpdateAppLinksDto) {
    return this.appLinks.update(dto);
  }
}
