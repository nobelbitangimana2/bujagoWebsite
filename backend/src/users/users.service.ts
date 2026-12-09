import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import type { AuthenticatedAdmin } from '../auth/auth.types.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import type { ChangeOwnPasswordDto } from './dto/change-own-password.dto.js';
import type { CreateAdminUserDto } from './dto/create-admin-user.dto.js';
import type { UpdateAdminUserDto } from './dto/update-admin-user.dto.js';

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: 'super_admin' | 'editor';
  created_at: string;
};

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
    private readonly revalidation: RevalidationService,
  ) {}

  async list() {
    const { data, error } = await this.supabase.client
      .from('profiles')
      .select('id, email, full_name, role, created_at')
      .order('created_at', { ascending: false });

    if (error) throwSupabaseError('load admin users', error);

    return {
      users: (data ?? []).map((profile) => this.toClientUser(profile)),
    };
  }

  async me(actor: AuthenticatedAdmin) {
    const { data, error } = await this.supabase.client
      .from('profiles')
      .select('id, email, full_name, role, created_at')
      .eq('id', actor.id)
      .maybeSingle();

    if (error) throwSupabaseError('load the admin session', error);
    if (!data) throw new NotFoundException('Admin profile not found.');

    return {
      session: {
        sub: data.id,
        email: data.email ?? actor.email,
        role: data.role,
        mustChangePassword: false,
      },
    };
  }

  async create(dto: CreateAdminUserDto) {
    const { data, error } = await this.supabase.client.auth.admin.createUser({
      email: dto.email,
      password: dto.password,
      email_confirm: true,
      user_metadata: { full_name: dto.fullName ?? '' },
    });

    if (error) this.throwAuthError('create the admin user', error);
    if (!data.user) {
      this.logger.error(
        'Supabase did not return the newly created admin user.',
      );
      throw new ServiceUnavailableException(
        'The admin user could not be created.',
      );
    }

    const { data: profile, error: profileError } = await this.supabase.client
      .from('profiles')
      .update({
        email: dto.email,
        full_name: dto.fullName ?? '',
        role: dto.role,
      })
      .eq('id', data.user.id)
      .select('id, email, full_name, role, created_at')
      .maybeSingle();

    if (profileError || !profile) {
      const { error: rollbackError } =
        await this.supabase.client.auth.admin.deleteUser(data.user.id);
      if (rollbackError) {
        this.logger.error(
          `Could not roll back failed admin creation (${data.user.id}).`,
        );
      }
      if (profileError) {
        throwSupabaseError('create the admin profile', profileError);
      }
      throw new ServiceUnavailableException(
        'The admin profile could not be created.',
      );
    }

    await this.revalidation.revalidatePublic();
    return { user: this.toClientUser(profile) };
  }

  async update(actor: AuthenticatedAdmin, id: string, dto: UpdateAdminUserDto) {
    if (
      dto.email === undefined &&
      dto.fullName === undefined &&
      dto.role === undefined &&
      dto.password === undefined
    ) {
      throw new BadRequestException(
        'At least one user field must be provided.',
      );
    }

    const { data: existing, error: lookupError } = await this.supabase.client
      .from('profiles')
      .select('id, email, full_name, role, created_at')
      .eq('id', id)
      .maybeSingle();

    if (lookupError) throwSupabaseError('load the admin profile', lookupError);
    if (!existing) throw new NotFoundException('Admin user not found.');

    if (
      actor.id === id &&
      existing.role === 'super_admin' &&
      dto.role === 'editor'
    ) {
      throw new ConflictException('You cannot change your own admin role.');
    }

    if (existing.role === 'super_admin' && dto.role === 'editor') {
      await this.ensureAnotherSuperAdminExists();
    }

    const authAttributes: {
      email?: string;
      email_confirm?: boolean;
      password?: string;
      user_metadata?: Record<string, string>;
    } = {};
    if (dto.email !== undefined) {
      authAttributes.email = dto.email;
      authAttributes.email_confirm = true;
    }
    if (dto.password !== undefined) authAttributes.password = dto.password;
    if (dto.fullName !== undefined) {
      authAttributes.user_metadata = { full_name: dto.fullName };
    }

    if (Object.keys(authAttributes).length > 0) {
      const { error } = await this.supabase.client.auth.admin.updateUserById(
        id,
        authAttributes,
      );
      if (error) this.throwAuthError('update the admin account', error);
    }

    const profileChanges: {
      email?: string;
      full_name?: string;
      role?: 'super_admin' | 'editor';
    } = {};
    if (dto.email !== undefined) profileChanges.email = dto.email;
    if (dto.fullName !== undefined) profileChanges.full_name = dto.fullName;
    if (dto.role !== undefined) profileChanges.role = dto.role;

    let updated = existing;
    if (Object.keys(profileChanges).length > 0) {
      const { data, error: updateError } = await this.supabase.client
        .from('profiles')
        .update(profileChanges)
        .eq('id', id)
        .select('id, email, full_name, role, created_at')
        .maybeSingle();

      if (updateError) {
        throwSupabaseError('update the admin profile', updateError);
      }
      if (!data) throw new NotFoundException('Admin user not found.');
      updated = data;
    }

    await this.revalidation.revalidatePublic();
    return { user: this.toClientUser(updated) };
  }

  async remove(actor: AuthenticatedAdmin, id: string) {
    if (actor.id === id) {
      throw new ConflictException('You cannot delete your own admin account.');
    }

    const { data: profile, error: lookupError } = await this.supabase.client
      .from('profiles')
      .select('id, role')
      .eq('id', id)
      .maybeSingle();

    if (lookupError) throwSupabaseError('load the admin profile', lookupError);
    if (!profile) throw new NotFoundException('Admin user not found.');

    if (profile.role === 'super_admin') {
      await this.ensureAnotherSuperAdminExists();
    }

    const { error } = await this.supabase.client.auth.admin.deleteUser(id);
    if (error) this.throwAuthError('delete the admin user', error);

    await this.revalidation.revalidatePublic();
    return { success: true };
  }

  async changeOwnPassword(
    actor: AuthenticatedAdmin,
    dto: ChangeOwnPasswordDto,
  ) {
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'The new password must be different from the current password.',
      );
    }

    const verifier = createClient(
      this.config.getOrThrow<string>('SUPABASE_URL'),
      this.config.getOrThrow<string>('SUPABASE_SERVICE_ROLE_KEY'),
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
    const { error: verificationError } = await verifier.auth.signInWithPassword(
      {
        email: actor.email,
        password: dto.currentPassword,
      },
    );

    if (verificationError) {
      const status =
        'status' in verificationError &&
        typeof verificationError.status === 'number'
          ? verificationError.status
          : undefined;
      if (status === 400 || status === 401) {
        throw new BadRequestException('The current password is incorrect.');
      }
      this.logger.error('Current admin password verification failed.');
      throw new ServiceUnavailableException(
        'The authentication provider is unavailable.',
      );
    }

    const { error } = await this.supabase.client.auth.admin.updateUserById(
      actor.id,
      { password: dto.newPassword },
    );
    if (error) this.throwAuthError('change the admin password', error);

    await this.revalidation.revalidatePublic();
    return { success: true };
  }

  private async ensureAnotherSuperAdminExists(): Promise<void> {
    const { count, error } = await this.supabase.client
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'super_admin');

    if (error) throwSupabaseError('verify the remaining super admins', error);
    if (count === null) {
      throw new ServiceUnavailableException(
        'The remaining super admins could not be verified.',
      );
    }
    if (count <= 1) {
      throw new ConflictException(
        'At least one super admin account must remain active.',
      );
    }
  }

  private toClientUser(profile: ProfileRow) {
    return {
      _id: profile.id,
      email: profile.email ?? '',
      fullName: profile.full_name ?? '',
      role: profile.role,
      isActive: true,
      createdAt: profile.created_at,
    };
  }

  private throwAuthError(operation: string, error: { status?: number }): never {
    const status = error.status;
    if (status === 409 || status === 422) {
      throw new ConflictException('An account with that email already exists.');
    }
    this.logger.error(
      `Authentication operation failed: ${operation}${status ? ` (${status})` : ''}`,
    );
    if (status !== undefined && status >= 500) {
      throw new ServiceUnavailableException(
        'The authentication provider is unavailable.',
      );
    }
    throw new BadRequestException(`Unable to ${operation}.`);
  }
}
