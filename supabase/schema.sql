create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'editor'
    check (role in ('super_admin', 'editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  section text not null
    check (section in ('hero', 'about', 'ride', 'drive', 'safety', 'footer')),
  key text not null,
  value_en text,
  value_fr text,
  value_en_json jsonb,
  value_fr_json jsonb,
  updated_at timestamptz not null default now(),
  unique (section, key)
);

create table if not exists public.faq_items (
  id uuid primary key default gen_random_uuid(),
  question_en text not null,
  question_fr text not null,
  answer_en text not null,
  answer_fr text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stats (
  id uuid primary key default gen_random_uuid(),
  label_en text not null,
  label_fr text not null,
  value integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_info (
  id uuid primary key default gen_random_uuid(),
  phone_numbers jsonb not null default '[]'::jsonb,
  emails jsonb not null default '[]'::jsonb,
  address_en text not null default '',
  address_fr text not null default '',
  whatsapp text not null default '',
  working_hours_en jsonb not null default '{}'::jsonb,
  working_hours_fr jsonb not null default '{}'::jsonb,
  map_embed_url text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (platform)
);

create table if not exists public.app_links (
  id uuid primary key default gen_random_uuid(),
  play_store_url text not null default 'https://play.google.com/store',
  app_store_url text not null default 'https://www.apple.com/app-store/',
  updated_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  imagekit_file_id text not null unique,
  url text not null,
  file_path text not null,
  name text not null,
  alt_en text not null default '',
  alt_fr text not null default '',
  usage text not null default 'general'
    check (usage in ('hero', 'about', 'logo', 'mockup', 'favicon', 'general')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists site_content_section_idx
  on public.site_content (section);
create index if not exists faq_items_published_sort_idx
  on public.faq_items (is_published, sort_order);
create index if not exists stats_sort_idx
  on public.stats (sort_order);
create index if not exists social_links_sort_idx
  on public.social_links (sort_order);
create index if not exists media_usage_created_idx
  on public.media (usage, created_at desc);
create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);
create index if not exists contact_messages_read_created_idx
  on public.contact_messages (is_read, created_at desc);
create index if not exists profiles_role_idx
  on public.profiles (role);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('super_admin', 'editor')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'super_admin'
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_super_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_super_admin() to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

alter table public.profiles enable row level security;
alter table public.site_content enable row level security;
alter table public.faq_items enable row level security;
alter table public.stats enable row level security;
alter table public.contact_info enable row level security;
alter table public.social_links enable row level security;
alter table public.app_links enable row level security;
alter table public.media enable row level security;
alter table public.contact_messages enable row level security;

grant select on public.site_content, public.faq_items, public.stats,
  public.contact_info, public.social_links, public.app_links, public.media
  to anon, authenticated;
grant insert, update, delete on public.site_content, public.faq_items, public.stats,
  public.contact_info, public.social_links, public.app_links, public.media
  to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

create policy "Profiles: users read own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "Profiles: super admins manage profiles"
  on public.profiles for all to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

create policy "Site content: public read"
  on public.site_content for select to anon, authenticated
  using (true);
create policy "Site content: admins manage"
  on public.site_content for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "FAQs: public read published"
  on public.faq_items for select to anon, authenticated
  using (is_published or (select public.is_admin()));
create policy "FAQs: admins manage"
  on public.faq_items for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Stats: public read"
  on public.stats for select to anon, authenticated
  using (true);
create policy "Stats: admins manage"
  on public.stats for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Contact info: public read"
  on public.contact_info for select to anon, authenticated
  using (true);
create policy "Contact info: admins manage"
  on public.contact_info for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Social links: public read"
  on public.social_links for select to anon, authenticated
  using (true);
create policy "Social links: admins manage"
  on public.social_links for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "App links: public read"
  on public.app_links for select to anon, authenticated
  using (true);
create policy "App links: admins manage"
  on public.app_links for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Media: public read"
  on public.media for select to anon, authenticated
  using (true);
create policy "Media: admins manage"
  on public.media for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Contact messages: public insert"
  on public.contact_messages for insert to anon, authenticated
  with check (true);
create policy "Contact messages: admins read"
  on public.contact_messages for select to authenticated
  using ((select public.is_admin()));
create policy "Contact messages: admins update"
  on public.contact_messages for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "Contact messages: admins delete"
  on public.contact_messages for delete to authenticated
  using ((select public.is_admin()));

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
