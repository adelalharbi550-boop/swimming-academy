-- ═══════════════════════════════════════════════════════════════
-- Swimming Academy Pro — Initial Schema
-- Migration: 001_initial_schema.sql
-- ═══════════════════════════════════════════════════════════════

-- ──────────────────────────────────────────
-- EXTENSIONS
-- ──────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ──────────────────────────────────────────
-- ENUMS
-- ──────────────────────────────────────────
create type user_role as enum ('admin', 'manager', 'coach', 'parent');
create type player_level as enum ('مبتدئ', 'متوسط', 'متقدم');
create type attendance_status as enum ('حاضر', 'غائب', 'متأخر', 'غائب محسوب', 'إجازة');
create type checkin_status as enum ('inside', 'left');
create type subscription_type as enum ('يومي', 'شهري', 'ربع سنوي', 'نصف سنوي', 'سنوي');

-- ──────────────────────────────────────────
-- HELPER: updated_at trigger
-- ──────────────────────────────────────────
create or replace function handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ──────────────────────────────────────────
-- TABLE: facilities
-- ──────────────────────────────────────────
create table if not exists facilities (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null unique,
  pool_capacity int  not null default 25,
  settings      jsonb not null default '{}',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger trg_facilities_updated_at
  before update on facilities
  for each row execute function handle_updated_at();

-- ──────────────────────────────────────────
-- TABLE: profiles  (extends auth.users)
-- ──────────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  facility_id uuid references facilities(id) on delete set null,
  name        text        not null,
  phone       text,
  role        user_role   not null default 'coach',
  pin         text        not null default upper(substring(md5(random()::text), 1, 6)),
  player_ids  uuid[]      not null default '{}',   -- for parents
  class_ids   uuid[]      not null default '{}',   -- for coaches
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on profiles
  for each row execute function handle_updated_at();

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'admin')
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ──────────────────────────────────────────
-- TABLE: classes
-- ──────────────────────────────────────────
create table if not exists classes (
  id          uuid primary key default gen_random_uuid(),
  facility_id uuid        not null references facilities(id) on delete cascade,
  name        text        not null,
  start_time  time        not null,
  end_time    time        not null,
  capacity    int         not null default 20,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger trg_classes_updated_at
  before update on classes
  for each row execute function handle_updated_at();

-- ──────────────────────────────────────────
-- TABLE: players
-- ──────────────────────────────────────────
create table if not exists players (
  id            uuid         primary key default gen_random_uuid(),
  facility_id   uuid         not null references facilities(id) on delete cascade,
  class_id      uuid         references classes(id) on delete set null,
  name          text         not null,
  phone         text,
  parent_phone  text,
  age           int,
  level         player_level not null default 'مبتدئ',
  session_hour  time,
  photo_url     text,
  active        boolean      not null default true,
  notes         text,
  total_sessions  int  not null default 12,
  used_sessions   int  not null default 0,
  created_at    timestamptz  not null default now(),
  updated_at    timestamptz  not null default now()
);

create trigger trg_players_updated_at
  before update on players
  for each row execute function handle_updated_at();

create index idx_players_facility on players(facility_id);
create index idx_players_class    on players(class_id);
create index idx_players_active   on players(facility_id, active);

-- ──────────────────────────────────────────
-- TABLE: subscriptions
-- ──────────────────────────────────────────
create table if not exists subscriptions (
  id          uuid              primary key default gen_random_uuid(),
  facility_id uuid              not null references facilities(id) on delete cascade,
  player_id   uuid              not null references players(id) on delete cascade,
  type        subscription_type not null default 'شهري',
  amount      numeric(10, 2)    not null default 0,
  paid        boolean           not null default false,
  start_date  date              not null,
  end_date    date              not null,
  created_at  timestamptz       not null default now()
);

create index idx_subscriptions_player on subscriptions(player_id);
create index idx_subscriptions_active on subscriptions(facility_id, end_date);

-- ──────────────────────────────────────────
-- TABLE: attendance
-- ──────────────────────────────────────────
create table if not exists attendance (
  id          uuid              primary key default gen_random_uuid(),
  facility_id uuid              not null references facilities(id) on delete cascade,
  player_id   uuid              not null references players(id) on delete cascade,
  class_id    uuid              references classes(id) on delete set null,
  date        date              not null,
  status      attendance_status not null,
  recorded_by uuid              references profiles(id) on delete set null,
  created_at  timestamptz       not null default now(),
  updated_at  timestamptz       not null default now(),
  unique(player_id, date)
);

create trigger trg_attendance_updated_at
  before update on attendance
  for each row execute function handle_updated_at();

create index idx_attendance_facility_date on attendance(facility_id, date);
create index idx_attendance_player        on attendance(player_id);

-- ──────────────────────────────────────────
-- TABLE: checkins
-- ──────────────────────────────────────────
create table if not exists checkins (
  id              uuid          primary key default gen_random_uuid(),
  facility_id     uuid          not null references facilities(id) on delete cascade,
  player_id       uuid          not null references players(id) on delete cascade,
  player_name     text          not null,
  class_id        uuid          references classes(id) on delete set null,
  check_in_time   timestamptz   not null default now(),
  check_out_time  timestamptz,
  duration_minutes int,
  status          checkin_status not null default 'inside',
  checked_by      uuid          references profiles(id) on delete set null,
  date            date          not null default current_date
);

create index idx_checkins_facility_date on checkins(facility_id, date);
create index idx_checkins_player        on checkins(player_id);

-- ──────────────────────────────────────────
-- SECURITY HELPER FUNCTIONS
-- ──────────────────────────────────────────
create or replace function get_my_facility_id()
returns uuid language sql stable security definer as $$
  select facility_id from profiles where id = auth.uid() limit 1;
$$;

create or replace function get_my_role()
returns user_role language sql stable security definer as $$
  select role from profiles where id = auth.uid() limit 1;
$$;

create or replace function is_facility_admin()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ──────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ──────────────────────────────────────────
alter table facilities    enable row level security;
alter table profiles      enable row level security;
alter table classes       enable row level security;
alter table players       enable row level security;
alter table subscriptions enable row level security;
alter table attendance    enable row level security;
alter table checkins      enable row level security;

-- ── FACILITIES ──
create policy "facilities: members can read own"
  on facilities for select
  using (id = get_my_facility_id());

create policy "facilities: admin can update own"
  on facilities for update
  using (id = get_my_facility_id() and is_facility_admin());

-- ── PROFILES ──
create policy "profiles: read same facility"
  on profiles for select
  using (facility_id = get_my_facility_id() or id = auth.uid());

create policy "profiles: admin can insert"
  on profiles for insert
  with check (facility_id = get_my_facility_id() and is_facility_admin());

create policy "profiles: self update"
  on profiles for update
  using (id = auth.uid());

create policy "profiles: admin update"
  on profiles for update
  using (facility_id = get_my_facility_id() and is_facility_admin());

-- ── CLASSES ──
create policy "classes: read same facility"
  on classes for select
  using (facility_id = get_my_facility_id());

create policy "classes: admin/manager write"
  on classes for all
  using (
    facility_id = get_my_facility_id()
    and get_my_role() in ('admin', 'manager')
  );

-- ── PLAYERS ──
create policy "players: admin/manager/coach read"
  on players for select
  using (
    facility_id = get_my_facility_id()
    and (
      get_my_role() in ('admin', 'manager', 'coach')
      or id = any(
        select unnest(player_ids) from profiles where id = auth.uid()
      )
    )
  );

create policy "players: admin/manager write"
  on players for insert
  with check (
    facility_id = get_my_facility_id()
    and get_my_role() in ('admin', 'manager')
  );

create policy "players: admin/manager update/delete"
  on players for update
  using (
    facility_id = get_my_facility_id()
    and get_my_role() in ('admin', 'manager')
  );

create policy "players: admin/manager delete"
  on players for delete
  using (
    facility_id = get_my_facility_id()
    and get_my_role() in ('admin', 'manager')
  );

-- ── SUBSCRIPTIONS ──
create policy "subscriptions: read same facility"
  on subscriptions for select
  using (facility_id = get_my_facility_id());

create policy "subscriptions: admin/manager write"
  on subscriptions for all
  using (
    facility_id = get_my_facility_id()
    and get_my_role() in ('admin', 'manager')
  );

-- ── ATTENDANCE ──
create policy "attendance: all roles read"
  on attendance for select
  using (facility_id = get_my_facility_id());

create policy "attendance: admin/manager/coach write"
  on attendance for all
  using (
    facility_id = get_my_facility_id()
    and get_my_role() in ('admin', 'manager', 'coach')
  );

-- ── CHECKINS ──
create policy "checkins: all roles read"
  on checkins for select
  using (facility_id = get_my_facility_id());

create policy "checkins: admin/manager write"
  on checkins for all
  using (
    facility_id = get_my_facility_id()
    and get_my_role() in ('admin', 'manager')
  );
