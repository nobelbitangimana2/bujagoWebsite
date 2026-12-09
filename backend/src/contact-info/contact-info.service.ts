import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import type { UpdateContactInfoDto } from './dto/update-contact-info.dto.js';

@Injectable()
export class ContactInfoService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly revalidation: RevalidationService,
  ) {}

  async get() {
    const { data, error } = await this.supabase.client
      .from('contact_info')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throwSupabaseError('load contact information', error);
    return { contact: data };
  }

  async update(dto: UpdateContactInfoDto) {
    const { data: existing, error: lookupError } = await this.supabase.client
      .from('contact_info')
      .select('id')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (lookupError) {
      throwSupabaseError('load contact information', lookupError);
    }

    const row = Object.assign({}, dto, {
      updated_at: new Date().toISOString(),
    });
    const result = existing
      ? await this.supabase.client
          .from('contact_info')
          .update(row)
          .eq('id', existing.id)
          .select('*')
          .single()
      : await this.supabase.client
          .from('contact_info')
          .insert(row)
          .select('*')
          .single();
    if (result.error) {
      throwSupabaseError('save contact information', result.error);
    }

    await this.revalidation.revalidatePublic();
    return { contact: result.data };
  }
}
