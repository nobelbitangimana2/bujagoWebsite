import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import type { AuthenticatedRequest } from './auth.types.js';
import { isAdminRole } from './auth.types.js';
import { SupabaseService } from '../supabase/supabase.service.js';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const match = request.headers.authorization?.match(/^Bearer\s+(.+)$/i);
    const token = match?.[1]?.trim();

    if (!token) {
      throw new UnauthorizedException('A bearer access token is required.');
    }

    const {
      data: { user },
      error: authError,
    } = await this.supabase.client.auth.getUser(token);

    if (authError) {
      const status =
        'status' in authError && typeof authError.status === 'number'
          ? authError.status
          : undefined;
      if (status === 400 || status === 401 || status === 403) {
        throw new UnauthorizedException('The access token is invalid.');
      }
      throw new ServiceUnavailableException(
        'The authentication provider is unavailable.',
      );
    }

    if (!user) {
      throw new UnauthorizedException('The access token is invalid.');
    }

    const { data: profile, error: profileError } = await this.supabase.client
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      throw new ServiceUnavailableException(
        'The user profile could not be verified.',
      );
    }

    if (!profile || !isAdminRole(profile.role)) {
      throw new ForbiddenException('An admin profile is required.');
    }

    request.adminUser = {
      id: user.id,
      email: user.email ?? '',
      role: profile.role,
    };

    return true;
  }
}
