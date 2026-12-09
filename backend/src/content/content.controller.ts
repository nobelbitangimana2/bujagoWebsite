import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { ContentService } from './content.service.js';
import { ContentSection } from './content-section.enum.js';
import { ContentQueryDto } from './dto/content-query.dto.js';
import { UpdateContentDto } from './dto/update-content.dto.js';

@ApiTags('content')
@Controller('content')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get()
  getAll(@Query() query: ContentQueryDto) {
    return this.content.getAll(query.lang ?? 'fr');
  }

  @Put(':section')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  updateSection(
    @Param('section', new ParseEnumPipe(ContentSection))
    section: ContentSection,
    @Body() dto: UpdateContentDto,
  ) {
    return this.content.updateSection(section, dto);
  }
}
