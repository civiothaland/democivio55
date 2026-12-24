-- รันครั้งเดียวใน Supabase > SQL Editor (ต้องรัน supabase-staff-lock-2-users.sql มาก่อน)
create table if not exists public.site_content (
  page text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
drop policy if exists site_content_read on public.site_content;
create policy site_content_read on public.site_content for select using (true);
drop policy if exists site_content_staff on public.site_content;
create policy site_content_staff on public.site_content for all to authenticated
  using (public.is_civio_staff()) with check (public.is_civio_staff());
