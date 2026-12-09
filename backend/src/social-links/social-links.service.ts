import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import type { CreateSocialLinkDto } from './dto/create-social-link.dto.js';
import type { UpdateSocialLinkDto } from './dto/update-social-link.dto.js';

@Injectable()
export class SocialLinksService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly revalidation: RevalidationService,
  ) {}

  async list() {
    const { data, error } = await this.supabase.client
      .from('social_links')
      .select('*')
      .order('sort_order');
    if (error) throwSupabaseError('load social links', error);
    return { links: data ?? [] };
  }

  async create(dto: CreateSocialLinkDto) {
    const { data, error } = await this.supabase.client
      .from('social_links')
      .insert(dto)
      .select('*')
      .single();
    if (error) throwSupabaseError('create social link', error);
    await this.revalidation.revalidatePublic();
    return { link: data };
  }

  async update(id: string, dto: UpdateSocialLinkDto) {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('At least one social link field is required.');
    }

    const { data, error } = await this.supabase.client
      .from('social_links')
      .update(
        Object.assign({}, dto, { updated_at: new Date().toISOString() }),
      )
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throwSupabaseError('update social link', error);
    if (!data) throw new NotFoundException('Social link not found.');
    await this.revalidation.revalidatePublic();
    return { link: data };
  }

  async remove(id: string): Promise<{ success: true }> {
    const { data, error } = await this.supabase.client
      .from('social_links')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (error) throwSupabaseError('delete social link', error);
    if (!data) throw new NotFoundException('Social link not found.');
    await this.revalidation.revalidatePublic();
    return { success: true };
  }
}
