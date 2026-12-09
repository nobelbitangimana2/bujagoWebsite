import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import type { CreateFaqDto } from './dto/create-faq.dto.js';
import type { UpdateFaqDto } from './dto/update-faq.dto.js';

@Injectable()
export class FaqService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly revalidation: RevalidationService,
  ) {}

  async listPublished() {
    const { data, error } = await this.supabase.client
      .from('faq_items')
      .select('*')
      .eq('is_published', true)
      .order('sort_order');
    if (error) throwSupabaseError('load published FAQs', error);
    return { items: data ?? [] };
  }

  async listAll() {
    const { data, error } = await this.supabase.client
      .from('faq_items')
      .select('*')
      .order('sort_order');
    if (error) throwSupabaseError('load FAQs', error);
    return { items: data ?? [] };
  }

  async create(dto: CreateFaqDto) {
    const { data, error } = await this.supabase.client
      .from('faq_items')
      .insert(dto)
      .select('*')
      .single();
    if (error) throwSupabaseError('create FAQ', error);

    await this.revalidation.revalidatePublic();
    return { item: data };
  }

  async update(id: string, dto: UpdateFaqDto) {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('At least one FAQ field is required.');
    }

    const { data, error } = await this.supabase.client
      .from('faq_items')
      .update(
        Object.assign({}, dto, { updated_at: new Date().toISOString() }),
      )
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throwSupabaseError('update FAQ', error);
    if (!data) throw new NotFoundException('FAQ not found.');

    await this.revalidation.revalidatePublic();
    return { item: data };
  }

  async remove(id: string): Promise<{ success: true }> {
    const { data, error } = await this.supabase.client
      .from('faq_items')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (error) throwSupabaseError('delete FAQ', error);
    if (!data) throw new NotFoundException('FAQ not found.');

    await this.revalidation.revalidatePublic();
    return { success: true };
  }
}
