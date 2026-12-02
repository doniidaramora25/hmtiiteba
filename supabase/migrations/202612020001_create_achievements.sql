-- Prestasi HMTI: metadata + galeri foto dengan jumlah fleksibel.
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Akademik',
  recipient text not null,
  achievement_level text not null default 'Kampus',
  organizer text,
  achievement_year integer not null,
  summary text not null,
  body text not null,
  cover_url text,
  published boolean not null default false,
  published_at timestamptz,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievement_images (
  id uuid primary key default gen_random_uuid(),
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists achievements_published_date_idx
  on public.achievements (published, achievement_year desc, created_at desc);
create index if not exists achievement_images_parent_idx
  on public.achievement_images (achievement_id, sort_order);

alter table public.achievements enable row level security;
alter table public.achievement_images enable row level security;

drop policy if exists "Public read published achievements" on public.achievements;
create policy "Public read published achievements"
  on public.achievements for select to anon, authenticated
  using (published = true or public.is_staff());

drop policy if exists "Staff manage achievements" on public.achievements;
create policy "Staff manage achievements"
  on public.achievements for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "Public read images for published achievements" on public.achievement_images;
create policy "Public read images for published achievements"
  on public.achievement_images for select to anon, authenticated
  using (
    exists (
      select 1 from public.achievements a
      where a.id = achievement_id and (a.published = true or public.is_staff())
    )
  );

drop policy if exists "Staff manage achievement images" on public.achievement_images;
create policy "Staff manage achievement images"
  on public.achievement_images for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
