alter table public.profiles
  add column full_name text not null default '',
  add column headline text not null default '',
  add column sector text not null default '',
  add column city text not null default '',
  add column can_help_with text not null default '',
  add column looking_for text not null default '',
  add column linkedin_url text not null default '',
  add column whatsapp_phone text not null default '',
  add column show_whatsapp boolean not null default false,
  add column newsletter_opt_in boolean not null default false,
  add column avatar_url text,
  add column last_seen_at timestamptz,
  add constraint profiles_whatsapp_phone_format check (whatsapp_phone = '' or whatsapp_phone ~ '^[1-9][0-9]{6,14}$'),
  add constraint profiles_whatsapp_visibility check (not show_whatsapp or whatsapp_phone <> '');

create function public.has_member_access()
returns boolean language sql stable set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status in ('active', 'trial')
  );
$$;

revoke all on function public.has_member_access() from public, anon, authenticated;
grant execute on function public.has_member_access() to authenticated;

grant update (
  full_name, headline, sector, city, can_help_with, looking_for, linkedin_url,
  whatsapp_phone, show_whatsapp, newsletter_opt_in
) on table public.profiles to authenticated;

create policy "Members can edit their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid() and status in ('active', 'trial'))
  with check (id = auth.uid() and status in ('active', 'trial'));

create function public.touch_member_profile()
returns void language sql security definer set search_path = ''
as $$
  update public.profiles set last_seen_at = now()
  where id = auth.uid() and status in ('active', 'trial');
$$;

revoke all on function public.touch_member_profile() from public, anon, authenticated;
grant execute on function public.touch_member_profile() to authenticated;

create function public.member_directory()
returns table (
  id uuid,
  full_name text,
  headline text,
  sector text,
  city text,
  can_help_with text,
  linkedin_url text,
  whatsapp_phone text,
  avatar_url text
)
language sql stable security definer set search_path = ''
as $$
  select profile.id, profile.full_name, profile.headline, profile.sector, profile.city,
    profile.can_help_with, profile.linkedin_url,
    case when profile.show_whatsapp then nullif(profile.whatsapp_phone, '') end,
    profile.avatar_url
  from public.profiles as profile
  where public.has_member_access()
    and profile.status in ('active', 'trial')
    and length(trim(profile.full_name)) > 0
  order by lower(profile.full_name), profile.id;
$$;

revoke all on function public.member_directory() from public, anon, authenticated;
grant execute on function public.member_directory() to authenticated;

create table public.whatsapp_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  tag text not null check (char_length(tag) between 1 and 40),
  description text not null check (char_length(description) between 2 and 800),
  invite_url text not null check (invite_url ~ '^https://chat[.]whatsapp[.]com/[A-Za-z0-9_-]+$'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default clock_timestamp()
);

alter table public.whatsapp_groups enable row level security;
revoke all on table public.whatsapp_groups from public, anon, authenticated;
grant select on table public.whatsapp_groups to authenticated;
grant select, insert, update, delete on table public.whatsapp_groups to service_role;

create policy "Members can read active WhatsApp groups"
  on public.whatsapp_groups for select to authenticated using (is_active and (select public.has_member_access()));

create function public.stamp_whatsapp_group_update()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create trigger whatsapp_groups_updated_at
  before update on public.whatsapp_groups
  for each row execute function public.stamp_whatsapp_group_update();
