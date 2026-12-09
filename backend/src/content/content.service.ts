import { BadRequestException, Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import { RevalidationService } from '../common/revalidation.service.js';
import { ContentSection } from './content-section.enum.js';
import type { UpdateContentDto } from './dto/update-content.dto.js';

type ContentRow = {
  section: string;
  key: string;
  value_en: string | null;
  value_fr: string | null;
  value_en_json: unknown;
  value_fr_json: unknown;
  updated_at?: string;
};

function isStructuredValue(value: unknown): boolean {
  return (typeof value === 'object' && value !== null) || Array.isArray(value);
}

@Injectable()
export class ContentService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly revalidation: RevalidationService,
  ) {}

  async getAll(lang: 'en' | 'fr' = 'fr') {
    const { data, error } = await this.supabase.client
      .from('site_content')
      .select('section,key,value_en,value_fr,value_en_json,value_fr_json')
      .order('section')
      .order('key');

    if (error) throwSupabaseError('load site content', error);

    const content: Record<string, Record<string, unknown>> = {};
    for (const row of data ?? []) {
      const section = row.section;
      const sectionContent = (content[section] ??= {});
      sectionContent[row.key] =
        lang === 'fr'
          ? row.value_fr_json ??
            row.value_fr ??
            row.value_en_json ??
            row.value_en
          : row.value_en_json ??
            row.value_en ??
            row.value_fr_json ??
            row.value_fr;
    }

    return { content };
  }

  async updateSection(
    section: ContentSection,
    dto: UpdateContentDto,
  ): Promise<{ success: true }> {
    const { data: existingRows, error: lookupError } = await this.supabase.client
      .from('site_content')
      .select('key,value_en,value_fr,value_en_json,value_fr_json')
      .eq('section', section);

    if (lookupError) throwSupabaseError('load existing site content', lookupError);

    const existing = new Map(
      (existingRows ?? []).map((row) => [row.key, row]),
    );
    const now = new Date().toISOString();
    const rows: ContentRow[] = Object.entries(dto.content).map(
      ([key, value]) => {
        const previous = existing.get(key);
        const structured = isStructuredValue(value);

        return {
          section,
          key,
          value_en:
            dto.lang === 'en'
              ? structured
                ? null
                : String(value)
              : (previous?.value_en ?? null),
          value_fr:
            dto.lang === 'fr'
              ? structured
                ? null
                : String(value)
              : (previous?.value_fr ?? null),
          value_en_json:
            dto.lang === 'en'
              ? structured
                ? value
                : null
              : (previous?.value_en_json ?? null),
          value_fr_json:
            dto.lang === 'fr'
              ? structured
                ? value
                : null
              : (previous?.value_fr_json ?? null),
          updated_at: now,
        };
      },
    );

    if (rows.length === 0) {
      throw new BadRequestException('At least one content field is required.');
    }

    const { error } = await this.supabase.client
      .from('site_content')
      .upsert(rows, { onConflict: 'section,key' });
    if (error) throwSupabaseError('save site content', error);

    await this.revalidation.revalidatePublic(dto.lang);
    return { success: true };
  }
}
