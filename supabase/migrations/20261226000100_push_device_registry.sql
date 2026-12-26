-- Per-account Android push registration. Tokens are only readable/writable by the
-- service-role Edge Function; clients must never query raw FCM tokens directly.
create table if not exists public.push_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fcm_token text not null unique,
  platform text not null default 'android' check (platform in ('android')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists push_devices_user_active_idx
  on public.push_devices (user_id, is_active);

alter table public.push_devices enable row level security;
-- Intentionally no authenticated/anon table policies. Only service-role functions
-- may access device tokens, preventing token harvesting from the public API.

create table if not exists public.user_notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  push_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.user_notification_preferences enable row level security;

drop policy if exists "Users can read own notification preferences"
  on public.user_notification_preferences;
create policy "Users can read own notification preferences"
  on public.user_notification_preferences
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own notification preferences"
  on public.user_notification_preferences;
create policy "Users can create own notification preferences"
  on public.user_notification_preferences
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own notification preferences"
  on public.user_notification_preferences;
create policy "Users can update own notification preferences"
  on public.user_notification_preferences
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- One campaign key is accepted once, so a workflow retry cannot resend the same campaign.
create table if not exists public.push_notification_campaigns (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique,
  title text not null,
  body text not null,
  route text not null default '/',
  target_roles text[] not null default '{}',
  target_user_ids uuid[] not null default '{}',
  status text not null default 'processing'
    check (status in ('processing', 'completed', 'failed')),
  targeted_users integer not null default 0,
  active_devices integer not null default 0,
  accepted_by_fcm integer not null default 0,
  failed_by_fcm integer not null default 0,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

alter table public.push_notification_campaigns enable row level security;
-- Campaign records are private to the service role, like device-token records.
