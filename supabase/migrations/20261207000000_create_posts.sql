create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 150),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  excerpt text not null check (char_length(excerpt) between 2 and 320),
  content_markdown text not null check (char_length(content_markdown) between 2 and 60000),
  cover_url text unique check (cover_url ~ '^/api/blog/covers/[a-f0-9-]{36}-[a-zA-Z0-9._-]+[.]webp$'),
  author_id uuid references public.profiles (id) on delete set null,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_published_at_idx on public.posts (published_at desc, id) where is_published;

create function public.stamp_blog_post()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  if not new.is_published then
    new.published_at := null;
  elsif tg_op = 'INSERT' then
    new.published_at := new.updated_at;
  elsif not old.is_published then
    new.published_at := new.updated_at;
  else
    new.published_at := old.published_at;
  end if;
  return new;
end;
$$;

create trigger posts_timestamps before insert or update on public.posts
  for each row execute function public.stamp_blog_post();

alter table public.posts enable row level security;
revoke all on table public.posts from public, anon, authenticated;
grant select on table public.posts to anon;
grant select, insert, update, delete on table public.posts to authenticated, service_role;
create policy "Anyone can read published posts"
  on public.posts for select to anon, authenticated using (is_published);
create policy "Admins can manage blog posts"
  on public.posts for all to authenticated
  using ((select public.has_admin_access())) with check ((select public.has_admin_access()));
