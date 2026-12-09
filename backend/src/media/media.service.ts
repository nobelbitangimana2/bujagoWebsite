import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import { ImageKitService } from './imagekit.service.js';
import type { CreateMediaDto } from './dto/create-media.dto.js';

@Injectable()
export class MediaService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly imagekit: ImageKitService,
    private readonly revalidation: RevalidationService,
  ) {}

  async list() {
    const { data, error } = await this.supabase.client
      .from('media')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throwSupabaseError('load media', error);
    return { resources: data ?? [] };
  }

  async saveMetadata(dto: CreateMediaDto) {
    const { data, error } = await this.supabase.client
      .from('media')
      .upsert(Object.assign({}, dto), { onConflict: 'imagekit_file_id' })
      .select('*')
      .single();
    if (error) throwSupabaseError('save media metadata', error);

    await this.revalidation.revalidatePublic();
    return { resource: data };
  }

  async remove(id: string): Promise<{ success: true }> {
    const { data: media, error: lookupError } = await this.supabase.client
      .from('media')
      .select('imagekit_file_id')
      .eq('id', id)
      .maybeSingle();
    if (lookupError) throwSupabaseError('load media for deletion', lookupError);
    if (!media) throw new NotFoundException('Media item not found.');

    await this.imagekit.deleteFile(media.imagekit_file_id);

    const { data: deleted, error: deleteError } = await this.supabase.client
      .from('media')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (deleteError) throwSupabaseError('delete media metadata', deleteError);
    if (!deleted) {
      throw new NotFoundException(
        'The media file was deleted, but its database record was not found.',
      );
    }

    await this.revalidation.revalidatePublic();
    return { success: true };
  }
}
