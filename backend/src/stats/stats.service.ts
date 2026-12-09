import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import type { CreateStatDto } from './dto/create-stat.dto.js';
import type { UpdateStatDto } from './dto/update-stat.dto.js';

@Injectable()
export class StatsService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly revalidation: RevalidationService,
  ) {}

  async list() {
    const { data, error } = await this.supabase.client
      .from('stats')
      .select('*')
      .order('sort_order');
    if (error) throwSupabaseError('load stats', error);
    return { stats: data ?? [] };
  }

  async create(dto: CreateStatDto) {
    const { data, error } = await this.supabase.client
      .from('stats')
      .insert(dto)
      .select('*')
      .single();
    if (error) throwSupabaseError('create stat', error);
    await this.revalidation.revalidatePublic();
    return { stat: data };
  }

  async update(id: string, dto: UpdateStatDto) {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('At least one stat field is required.');
    }

    const { data, error } = await this.supabase.client
      .from('stats')
      .update(
        Object.assign({}, dto, { updated_at: new Date().toISOString() }),
      )
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throwSupabaseError('update stat', error);
    if (!data) throw new NotFoundException('Stat not found.');
    await this.revalidation.revalidatePublic();
    return { stat: data };
  }

  async remove(id: string): Promise<{ success: true }> {
    const { data, error } = await this.supabase.client
      .from('stats')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (error) throwSupabaseError('delete stat', error);
    if (!data) throw new NotFoundException('Stat not found.');
    await this.revalidation.revalidatePublic();
    return { success: true };
  }
}
