import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { RevalidationService } from '../common/revalidation.service.js';
import { throwSupabaseError } from '../common/supabase-error.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import type { CreateContactMessageDto } from './dto/create-contact-message.dto.js';
import type { ListContactMessagesDto } from './dto/list-contact-messages.dto.js';
import type { UpdateContactMessageDto } from './dto/update-contact-message.dto.js';

type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

const MESSAGE_COLUMNS = 'id, name, email, phone, message, is_read, created_at';
const CSV_BATCH_SIZE = 1000;

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    private readonly supabase: SupabaseService,
    private readonly revalidation: RevalidationService,
  ) {}

  async submit(dto: CreateContactMessageDto) {
    if (dto.website) {
      return { success: true };
    }

    const { error } = await this.supabase.client
      .from('contact_messages')
      .insert({
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        message: dto.message,
      });

    if (error) throwSupabaseError('save the contact message', error);
    return { success: true };
  }

  async list(query: ListContactMessagesDto) {
    const page = query.page || 1;
    const limit = query.limit || 100;
    const from = (page - 1) * limit;
    let request = this.supabase.client
      .from('contact_messages')
      .select(MESSAGE_COLUMNS, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + limit - 1);
    const filter = this.searchFilter(query.search);
    if (filter) request = request.or(filter);

    const { data, error, count } = await request;

    if (error) throwSupabaseError('load contact messages', error);

    return {
      messages: (data ?? []).map((message) => this.toClientMessage(message)),
      total: count ?? 0,
      page,
      limit,
      totalPages: Math.ceil((count ?? 0) / limit),
    };
  }

  async exportCsv(search?: string): Promise<string> {
    const rows: ContactMessageRow[] = [];

    for (let from = 0; ; from += CSV_BATCH_SIZE) {
      let request = this.supabase.client
        .from('contact_messages')
        .select(MESSAGE_COLUMNS)
        .order('created_at', { ascending: false })
        .range(from, from + CSV_BATCH_SIZE - 1);
      const filter = this.searchFilter(search);
      if (filter) request = request.or(filter);

      const { data, error } = await request;

      if (error) throwSupabaseError('export contact messages', error);
      const batch = (data ?? []) as ContactMessageRow[];
      rows.push(...batch);
      if (batch.length < CSV_BATCH_SIZE) break;
    }

    const header = ['name', 'email', 'phone', 'message', 'date'];
    const lines = [
      header.map((value) => this.csvCell(value)).join(','),
      ...rows.map((row) =>
        [row.name, row.email, row.phone ?? '', row.message, row.created_at]
          .map((value) => this.csvCell(value))
          .join(','),
      ),
    ];

    return `\uFEFF${lines.join('\r\n')}\r\n`;
  }

  async update(id: string, dto: UpdateContactMessageDto) {
    const { data, error } = await this.supabase.client
      .from('contact_messages')
      .update({ is_read: dto.isRead })
      .eq('id', id)
      .select(MESSAGE_COLUMNS)
      .maybeSingle();

    if (error) throwSupabaseError('update the contact message', error);
    if (!data) throw new NotFoundException('Contact message not found.');

    await this.revalidateAfterAdminWrite();
    return { message: this.toClientMessage(data) };
  }

  async remove(id: string) {
    const { data, error } = await this.supabase.client
      .from('contact_messages')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) throwSupabaseError('delete the contact message', error);
    if (!data) throw new NotFoundException('Contact message not found.');

    await this.revalidateAfterAdminWrite();
    return { success: true };
  }

  private searchFilter(search?: string): string | undefined {
    const term = search?.trim();

    if (!term) return undefined;
    const escaped = term.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const pattern = `"%${escaped}%"`;
    return `name.ilike.${pattern},email.ilike.${pattern},message.ilike.${pattern}`;
  }

  private toClientMessage(message: ContactMessageRow) {
    return {
      _id: message.id,
      name: message.name,
      email: message.email,
      phone: message.phone ?? '',
      message: message.message,
      isRead: message.is_read,
      createdAt: message.created_at,
    };
  }

  private csvCell(value: string): string {
    let firstNonControl = 0;
    while (
      firstNonControl < value.length &&
      value.charCodeAt(firstNonControl) <= 0x20
    ) {
      firstNonControl += 1;
    }
    const first = value[firstNonControl];
    const safeValue = first && '=+-@'.includes(first) ? `'${value}` : value;
    return `"${safeValue.replaceAll('"', '""')}"`;
  }

  private async revalidateAfterAdminWrite(): Promise<void> {
    try {
      await this.revalidation.revalidatePublic();
    } catch (error) {
      this.logger.error(
        'Contact message changed, but public cache revalidation failed.',
      );
      throw error;
    }
  }
}
