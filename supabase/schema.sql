-- BlinkBuzz company site · Supabase project "blinkbuzz-company" (dfhllopzogzwdelcyuft)
-- Already applied to the live project. Kept here as a record / for rebuilding.

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create schema if not exists private;
grant usage on schema private to anon, authenticated;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

create policy "admins read own row" on public.admins for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

-- site_settings (single row, id = 1): public read, admin update
-- services, projects, team_members: public read of published rows, admin full CRUD
-- messages: anyone can insert (contact form), admins read/update/delete
-- storage bucket "media" (public, 5 MB, images only): admin upload/update/delete
-- See the migrations in the Supabase dashboard (Database → Migrations) for the full DDL:
--   initial_company_schema, seed_starter_content, move_is_admin_to_private_schema

-- Make a user an admin (after creating them under Authentication → Users):
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
