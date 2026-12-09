import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { CreateContactMessageDto } from './dto/create-contact-message.dto.js';
import { ListContactMessagesDto } from './dto/list-contact-messages.dto.js';
import { UpdateContactMessageDto } from './dto/update-contact-message.dto.js';
import { MessagesService } from './messages.service.js';

@ApiTags('contact-messages')
@Controller('contact-messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 5, ttl: 600_000 } })
  submit(@Body() dto: CreateContactMessageDto) {
    return this.messages.submit(dto);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  async list(
    @Query() query: ListContactMessagesDto,
    @Res() response: Response,
  ) {
    if (query.export === 'csv') {
      const csv = await this.messages.exportCsv(query.search);
      response
        .set({
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="bujago-messages.csv"',
          'Cache-Control': 'no-store',
        })
        .send(csv);
      return;
    }

    response.json(await this.messages.list(query));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateContactMessageDto,
  ) {
    return this.messages.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles('super_admin', 'editor')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.messages.remove(id);
  }
}
