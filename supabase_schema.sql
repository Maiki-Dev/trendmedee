-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Articles Table
create table if not exists articles (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  cover_image text,
  category text not null,
  author_id text, -- Simplified for now, can be linked to auth.users or separate authors table
  author_name text,
  author_avatar text,
  published_at timestamp with time zone default timezone('utc'::text, now()),
  views integer default 0,
  is_trending boolean default false,
  is_breaking boolean default false,
  is_featured boolean default false
);

-- Enable Row Level Security (RLS)
alter table articles enable row level security;

-- Create Policy (Allow read access to everyone)
create policy "Public articles are viewable by everyone"
  on articles for select
  using (true);

-- Create Policy (Allow insert/update/delete only for authenticated users)
create policy "Authenticated users can modify articles"
  on articles for all
  using (auth.role() = 'authenticated');

-- STORAGE SETUP (Images)
-- Create a bucket for article images
insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do nothing;

-- Storage Policy: Allow public to view images
create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'article-images' );

-- Storage Policy: Allow authenticated users to upload images
create policy "Authenticated Upload"
  on storage.objects for insert
  with check ( bucket_id = 'article-images' and auth.role() = 'authenticated' );

-- Insert Mock Data (Optional - only if table is empty)
insert into articles (
  title, slug, excerpt, content, cover_image, category, 
  author_name, author_avatar, published_at, views, is_featured, is_trending
) 
select 
  'Монгол улсын эдийн засгийн өсөлт 2024 онд 6% хүрэх төлөвтэй байна',
  'mongolia-economy-growth-2024',
  'Дэлхийн банкны сүүлийн тайлангаар Монгол улсын эдийн засаг уул уурхайн салбарын сэргэлттэй холбоотойгоор өсөх хандлагатай байна.',
  '<p>Дэлгэрэнгүй мэдээлэл...</p>',
  'https://placehold.co/800x450?text=Economy+Growth',
  'Эдийн засаг',
  'Б. Болд',
  '/avatars/user-1.png',
  '2024-02-10T08:00:00Z',
  1250,
  true,
  true
where not exists (select 1 from articles limit 1);
