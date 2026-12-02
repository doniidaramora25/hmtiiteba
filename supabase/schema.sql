-- HMTI ITEBA | Database schema production starter
-- Jalankan seluruh file ini di Supabase SQL Editor sebagai project owner.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'member' check (role in ('admin','moderator','editor','member')),
  created_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null,
  body text not null,
  category text not null default 'Kabar HMTI',
  cover_url text,
  published boolean not null default false,
  published_at timestamptz,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  description text,
  category text not null default 'Pengembangan',
  image_url text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null,
  department text,
  photo_url text,
  period text not null default '2026/2027',
  sort_order integer not null default 0,
  published boolean not null default true
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  image_url text not null,
  event_date date,
  description text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  student_id text,
  study_program text,
  cohort integer,
  status text not null default 'pending' check (status in ('pending','active','inactive')),
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text,
  amount numeric(14,2) not null check (amount > 0),
  note text,
  payment_reference text,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

-- Buat profil otomatis saat user Auth dibuat. Role default tetap member.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), 'member')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.articles enable row level security;
alter table public.programs enable row level security;
alter table public.team_members enable row level security;
alter table public.gallery_items enable row level security;
alter table public.members enable row level security;
alter table public.inquiries enable row level security;
alter table public.donations enable row level security;

-- Helper: hak admin/editor hanya diberikan melalui profiles oleh project owner.
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin','moderator','editor')
  );
$$;

create policy "Profiles read own or staff" on public.profiles
for select to authenticated using (id = (select auth.uid()) or public.is_staff());
create policy "Staff manage profiles" on public.profiles
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public read published articles" on public.articles
for select to anon, authenticated using (published = true or public.is_staff());
create policy "Staff manage articles" on public.articles
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public read published programs" on public.programs
for select to anon, authenticated using (published = true or public.is_staff());
create policy "Staff manage programs" on public.programs
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public read team" on public.team_members
for select to anon, authenticated using (published = true or public.is_staff());
create policy "Staff manage team" on public.team_members
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public read gallery" on public.gallery_items
for select to anon, authenticated using (published = true or public.is_staff());
create policy "Staff manage gallery" on public.gallery_items
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage members" on public.members
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "Staff manage inquiries" on public.inquiries
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "Staff manage donations" on public.donations
for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Public INSERT terbatas untuk formulir inquiry; tidak ada akses baca publik.
create policy "Anyone can submit inquiry" on public.inquiries
for insert to anon, authenticated with check (
  length(trim(name)) between 2 and 120 and
  length(trim(email)) between 5 and 254 and
  length(trim(message)) between 5 and 5000
);

-- Storage bucket publik untuk gambar website. Penghapusan/unggah dibatasi staff.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hmti-media','hmti-media',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Public read HMTI media" on storage.objects
for select to anon, authenticated using (bucket_id = 'hmti-media');
create policy "Staff upload HMTI media" on storage.objects
for insert to authenticated with check (bucket_id = 'hmti-media' and public.is_staff());
create policy "Staff update HMTI media" on storage.objects
for update to authenticated using (bucket_id = 'hmti-media' and public.is_staff())
with check (bucket_id = 'hmti-media' and public.is_staff());
create policy "Staff delete HMTI media" on storage.objects
for delete to authenticated using (bucket_id = 'hmti-media' and public.is_staff());

-- Setelah akun pertama dibuat di Authentication > Users, jalankan:
-- update public.profiles set role='admin', full_name='Nama Admin' where id='UUID_USER';
