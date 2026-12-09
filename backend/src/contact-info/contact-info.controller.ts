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
import { UpdateContactInfoDto } from './dto/update-contact-info.dto.js';
import { ContactInfoService } from './contact-info.service.js';

@ApiTags('contact-info')
@Controller('contact-info')
export class ContactInfoController {
  constructor(private readonly contactInfo: ContactInfoService) {}

  @Get()
  get() {
    return this.contactInfo.get();
  }

  @Put()
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  update(@Body() dto: UpdateContactInfoDto) {
    return this.contactInfo.update(dto);
  }
}
