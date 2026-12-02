-- Jalankan sekali di Supabase SQL Editor untuk mengaktifkan dokumentasi artikel.
-- Bucket hmti-media dan policy Storage dibuat oleh schema.sql sebelumnya.

create table if not exists public.article_images (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists article_images_article_sort_idx
  on public.article_images(article_id, sort_order);

alter table public.article_images enable row level security;

drop policy if exists "Public read images for published articles" on public.article_images;
create policy "Public read images for published articles" on public.article_images
for select to anon, authenticated
using (
  exists (
    select 1 from public.articles
    where articles.id = article_images.article_id
      and (articles.published = true or public.is_staff())
  )
);

drop policy if exists "Staff manage article images" on public.article_images;
create policy "Staff manage article images" on public.article_images
for all to authenticated
using (public.is_staff())
with check (public.is_staff());
