import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { ChangeOwnPasswordDto } from './dto/change-own-password.dto.js';
import { CreateAdminUserDto } from './dto/create-admin-user.dto.js';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @Roles('super_admin', 'editor')
  me(@Req() request: AuthenticatedRequest) {
    return this.users.me(request.adminUser!);
  }

  @Get()
  @Roles('super_admin')
  list() {
    return this.users.list();
  }

  @Post()
  @Roles('super_admin')
  create(@Body() dto: CreateAdminUserDto) {
    return this.users.create(dto);
  }

  @Patch('me/password')
  @Roles('super_admin', 'editor')
  changeOwnPassword(
    @Req() request: AuthenticatedRequest,
    @Body() dto: ChangeOwnPasswordDto,
  ) {
    return this.users.changeOwnPassword(request.adminUser!, dto);
  }

  @Patch(':id')
  @Roles('super_admin')
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateAdminUserDto,
  ) {
    return this.users.update(request.adminUser!, id, dto);
  }

  @Delete(':id')
  @Roles('super_admin')
  remove(
    @Req() request: AuthenticatedRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.users.remove(request.adminUser!, id);
  }
}
