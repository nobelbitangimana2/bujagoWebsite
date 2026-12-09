import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import type { UpdateAppLinksDto } from './dto/update-app-links.dto.js';

@Injectable()
export class AppLinksService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly revalidation: RevalidationService,
  ) {}

  async get() {
    const { data, error } = await this.supabase.client
      .from('app_links')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throwSupabaseError('load app links', error);
    return { links: data };
  }

  async update(dto: UpdateAppLinksDto) {
    const { data: existing, error: lookupError } = await this.supabase.client
      .from('app_links')
      .select('id')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (lookupError) throwSupabaseError('load app links', lookupError);

    const row = Object.assign({}, dto, {
      updated_at: new Date().toISOString(),
    });
    const result = existing
      ? await this.supabase.client
          .from('app_links')
          .update(row)
          .eq('id', existing.id)
          .select('*')
          .single()
      : await this.supabase.client
          .from('app_links')
          .insert(row)
          .select('*')
          .single();
    if (result.error) throwSupabaseError('save app links', result.error);

    await this.revalidation.revalidatePublic();
    return { links: result.data };
  }
}
