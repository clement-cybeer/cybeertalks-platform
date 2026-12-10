alter table public.posts add column content_format text not null default 'markdown'
  check (content_format in ('markdown', 'html'));

alter table public.profiles drop constraint profiles_whatsapp_phone_format;
alter table public.profiles add constraint profiles_whatsapp_phone_format
  check (whatsapp_phone = '' or whatsapp_phone ~ '^\+?[1-9][0-9]{6,14}$');
