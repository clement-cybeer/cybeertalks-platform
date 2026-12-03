alter table public.profiles drop constraint profiles_role_check, drop constraint profiles_status_check;
update public.profiles set role = 'member' where role = 'user';
alter table public.profiles
  alter column role set default 'member',
  add constraint profiles_role_check check (role in ('member', 'admin')),
  add constraint profiles_status_check check (status in ('active', 'trial', 'banned')),
  add column created_at timestamptz not null default now();

-- Keep database authorization aligned with server-side access checks.
create or replace function public.has_member_access()
returns boolean language sql stable set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid()
      and (status = 'active' or (status = 'trial' and (trial_ends_at is null or trial_ends_at > now())))
  );
$$;

create function public.has_admin_access()
returns boolean language sql stable set search_path = ''
as $$
  select public.has_member_access() and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.has_admin_access() from public, anon, authenticated;
grant execute on function public.has_admin_access() to authenticated;

drop policy "Members can edit their own profile" on public.profiles;
create policy "Members can edit their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid() and (select public.has_member_access()))
  with check (id = auth.uid() and (select public.has_member_access()));

create or replace function public.touch_member_profile()
returns void language sql security definer set search_path = ''
as $$
  update public.profiles set last_seen_at = now()
  where id = auth.uid() and public.has_member_access();
$$;

create or replace function public.member_directory()
returns table (
  id uuid, full_name text, headline text, sector text, city text, can_help_with text,
  linkedin_url text, whatsapp_phone text, avatar_url text
)
language sql stable security definer set search_path = ''
as $$
  select profile.id, profile.full_name, profile.headline, profile.sector, profile.city,
    profile.can_help_with, profile.linkedin_url,
    case when profile.show_whatsapp then nullif(profile.whatsapp_phone, '') end, profile.avatar_url
  from public.profiles as profile
  where public.has_member_access()
    and (profile.status = 'active' or (profile.status = 'trial'
      and (profile.trial_ends_at is null or profile.trial_ends_at > now())))
    and length(trim(profile.full_name)) > 0
  order by lower(profile.full_name), profile.id;
$$;

-- An old invitation or CRM approval must not reactivate a banned profile.
create function public.reject_banned_trial()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if old.status = 'banned' and new.status = 'trial' then
    raise exception 'A banned account cannot be moved to trial';
  end if;
  return new;
end;
$$;

create trigger profiles_reject_banned_trial
  before update of status on public.profiles for each row
  execute function public.reject_banned_trial();

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 150),
  description text not null check (char_length(description) between 2 and 1200),
  category text not null check (category in ('plantilla', 'charla', 'guia', 'herramienta')),
  type text not null check (type in ('file', 'video', 'link')),
  file_key text unique,
  external_url text,
  created_by uuid references auth.users (id) on delete set null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  check (
    (type = 'file' and file_key like 'resources/%' and external_url is null)
    or (type in ('video', 'link') and external_url like 'https://%' and file_key is null)
  ),
  check ((type = 'file') = (file_key is not null)),
  check ((type <> 'file') = (external_url is not null))
);

create index resources_published_idx on public.resources (created_at desc) where is_published;
alter table public.resources enable row level security;
revoke all on table public.resources from public, anon, authenticated;
grant select, insert, update, delete on table public.resources to authenticated, service_role;
create policy "Members can read published resources"
  on public.resources for select to authenticated
  using (is_published and (select public.has_member_access()));
create policy "Admins can manage resources"
  on public.resources for all to authenticated
  using ((select public.has_admin_access())) with check ((select public.has_admin_access()));

create table public.email_campaigns (
  id uuid primary key default gen_random_uuid(),
  subject text not null check (char_length(subject) between 2 and 150),
  body_markdown text not null check (char_length(body_markdown) between 2 and 12000),
  audience text not null check (audience in ('all_opt_in', 'active_only', 'trial_only')),
  recipients_count integer not null check (recipients_count between 1 and 100),
  sent_by uuid references auth.users (id) on delete set null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  delivery_status text not null default 'sending' check (delivery_status in ('sending', 'sent', 'failed', 'unknown')),
  is_test boolean not null default false
);

create index email_campaigns_created_at_idx on public.email_campaigns (created_at desc);
alter table public.email_campaigns enable row level security;
revoke all on table public.email_campaigns from public, anon, authenticated;
grant select on table public.email_campaigns to authenticated;
grant select, insert, update on table public.email_campaigns to service_role;
create policy "Admins can read campaigns"
  on public.email_campaigns for select to authenticated using ((select public.has_admin_access()));

create function public.newsletter_recipients(segment text)
returns table (email text)
language sql stable security definer set search_path = ''
as $$
  select distinct lower(account.email)
  from public.profiles profile join auth.users account on account.id = profile.id
  where profile.newsletter_opt_in and account.email_confirmed_at is not null and account.email is not null
    and (profile.status = 'active' or (profile.status = 'trial'
      and (profile.trial_ends_at is null or profile.trial_ends_at > now())))
    and (segment = 'all_opt_in' or (segment = 'active_only' and profile.status = 'active')
      or (segment = 'trial_only' and profile.status = 'trial'))
  order by 1
  limit 101;
$$;

revoke all on function public.newsletter_recipients(text) from public, anon, authenticated;
grant execute on function public.newsletter_recipients(text) to service_role;

-- Reserve capacity before sending and serialize competing requests. Uncertain sends
-- count against both limits, as the provider may already have accepted them.
create function public.reserve_email_campaign(
  campaign_id uuid, campaign_subject text, campaign_body text, segment text,
  recipient_total integer, sender_id uuid, test_send boolean
)
returns text language plpgsql set search_path = ''
as $$
declare
  sent_today integer;
  sent_this_month integer;
begin
  perform pg_advisory_xact_lock(573203);
  if exists (select 1 from public.email_campaigns where id = campaign_id) then
    return 'duplicate';
  end if;

  select coalesce(sum(recipients_count), 0) into sent_today from public.email_campaigns
  where created_at >= date_trunc('day', now(), 'UTC') and delivery_status <> 'failed';
  select coalesce(sum(recipients_count), 0) into sent_this_month from public.email_campaigns
  where created_at >= date_trunc('month', now(), 'UTC') and delivery_status <> 'failed';
  if recipient_total > 100 or sent_today + recipient_total > 100 or sent_this_month + recipient_total > 3000 then
    return 'quota';
  end if;

  insert into public.email_campaigns (id, subject, body_markdown, audience, recipients_count, sent_by, is_test)
  values (campaign_id, campaign_subject, campaign_body, segment, recipient_total, sender_id, test_send);
  return 'reserved';
end;
$$;

revoke all on function public.reserve_email_campaign(uuid, text, text, text, integer, uuid, boolean) from public, anon, authenticated;
grant execute on function public.reserve_email_campaign(uuid, text, text, text, integer, uuid, boolean) to service_role;

create function public.admin_members(member_filter text, search_text text)
returns table (
  id uuid, full_name text, email text, avatar_url text, status text, role text,
  trial_ends_at timestamptz, last_seen_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select profile.id, profile.full_name, account.email, profile.avatar_url, profile.status,
    profile.role, profile.trial_ends_at, profile.last_seen_at
  from public.profiles profile join auth.users account on account.id = profile.id
  where (
    member_filter = 'all'
    or (member_filter = 'trial' and profile.status = 'trial')
    or (member_filter = 'expired' and profile.status = 'trial' and profile.trial_ends_at <= now())
    or (member_filter = 'inactive' and profile.status in ('active', 'trial')
      and coalesce(profile.last_seen_at, account.created_at, profile.created_at) <= now() - interval '30 days')
    or (member_filter = 'banned' and profile.status = 'banned')
  )
    and strpos(lower(profile.full_name || ' ' || coalesce(account.email, '')), lower(search_text)) > 0
  order by lower(profile.full_name), profile.id;
$$;

revoke all on function public.admin_members(text, text) from public, anon, authenticated;
grant execute on function public.admin_members(text, text) to service_role;

create function public.extend_member_trial(member_id uuid)
returns boolean language plpgsql set search_path = ''
as $$
begin
  update public.profiles
    set trial_ends_at = greatest(now(), trial_ends_at) + interval '15 days'
    where id = member_id and status = 'trial';
  return found;
end;
$$;

revoke all on function public.extend_member_trial(uuid) from public, anon, authenticated;
grant execute on function public.extend_member_trial(uuid) to service_role;
