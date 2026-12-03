alter table public.profiles
  add column status text not null default 'active' check (status in ('active', 'trial')),
  add column trial_ends_at timestamptz;

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  occupation text not null,
  motivation text not null,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'call_pending', 'trial', 'member', 'rejected')),
  internal_notes text not null default ''
);

create index applications_pipeline_idx on public.applications (status, created_at desc);

alter table public.applications enable row level security;
revoke all on table public.applications from public, anon, authenticated;
grant select, insert, update on table public.applications to service_role;

-- Resolve confirmed accounts or previously invited users when an invitation reports an existing user.
create function public.application_auth_user(app_email text)
returns uuid language sql stable security definer set search_path = ''
as $$
  select id from auth.users
  where lower(email) = lower(app_email) and (email_confirmed_at is not null or invited_at is not null)
  limit 1
$$;

revoke all on function public.application_auth_user(text) from public, anon, authenticated;
grant execute on function public.application_auth_user(text) to service_role;

-- Profiles and pipeline stages commit together. Retrying an approval cannot extend a trial.
create function public.approve_application(app_id uuid, invited_user_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  application public.applications%rowtype;
begin
  select * into strict application from public.applications where id = app_id for update;
  if application.status = 'trial' then
    return;
  end if;
  if application.status not in ('new', 'call_pending') then
    raise exception 'Application is not pending';
  end if;
  if not exists (
    select 1 from auth.users where id = invited_user_id and lower(email) = lower(application.email)
  ) then
    raise exception 'User does not match the application';
  end if;

  insert into public.profiles (id, status, trial_ends_at)
  values (invited_user_id, 'trial', now() + interval '30 days')
  on conflict (id) do update
  set status = excluded.status, trial_ends_at = excluded.trial_ends_at;

  update public.applications set status = 'trial' where id = app_id;
end
$$;

revoke all on function public.approve_application(uuid, uuid) from public, anon, authenticated;
grant execute on function public.approve_application(uuid, uuid) to service_role;
grant select, insert, update on table public.profiles to service_role;
