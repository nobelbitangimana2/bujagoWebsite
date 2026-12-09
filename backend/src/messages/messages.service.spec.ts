import { MessagesService } from './messages.service.js';
import type { RevalidationService } from '../common/revalidation.service.js';
import type { SupabaseService } from '../supabase/supabase.service.js';

describe('MessagesService', () => {
  it('does not store a message when the honeypot is filled', async () => {
    const insert = vi.fn();
    const from = vi.fn(() => ({ insert }));
    const supabase = {
      client: {
        from,
      },
    } as unknown as SupabaseService;
    const service = new MessagesService(supabase, {} as RevalidationService);

    await expect(
      service.submit({
        name: 'Test User',
        email: 'test@example.com',
        phone: '',
        message: 'A valid contact message.',
        website: 'bot-filled-this',
      }),
    ).resolves.toEqual({ success: true });

    expect(from).not.toHaveBeenCalled();
  });

  it('stores valid public contact messages', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const from = vi.fn(() => ({ insert }));
    const supabase = {
      client: { from },
    } as unknown as SupabaseService;
    const service = new MessagesService(supabase, {} as RevalidationService);

    await expect(
      service.submit({
        name: 'Test User',
        email: 'test@example.com',
        phone: '+123456789',
        message: 'A valid contact message.',
      }),
    ).resolves.toEqual({ success: true });

    expect(from).toHaveBeenCalledWith('contact_messages');
    expect(insert).toHaveBeenCalledWith({
      name: 'Test User',
      email: 'test@example.com',
      phone: '+123456789',
      message: 'A valid contact message.',
    });
  });
});
