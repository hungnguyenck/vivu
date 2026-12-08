-- Gamify: XP, cấp độ, danh hiệu, huy hiệu, chuyên gia local, nhiệm vụ, bảng xếp hạng tuần.
-- Giai đoạn này chỉ để cho vui: không đổi ra tiền, không có quà.

-- Sổ XP chỉ ghi thêm. Gian lận thì đánh dấu revoked_at rồi tính lại, không xoá dòng.
create table public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null,
  reason text not null,
  ref_table text,
  ref_id uuid,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index xp_events_user_idx on public.xp_events (user_id, created_at);
create unique index xp_events_once_idx on public.xp_events (user_id, reason, ref_id) where ref_id is not null;

create or replace function public.xp_events_append_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'xp_events is append-only';
  end if;
  if new.user_id <> old.user_id or new.amount <> old.amount or new.reason <> old.reason
     or new.ref_id is distinct from old.ref_id or new.created_at <> old.created_at then
    raise exception 'xp_events is append-only: only revoked_at can change';
  end if;
  return new;
end;
$$;

create trigger xp_events_guard before update or delete on public.xp_events
  for each row execute function public.xp_events_append_only();

-- Cấp độ: mỗi cấp cần thêm 100 XP so với cấp trước (100, 300, 600, ...).
create or replace function public.level_for_xp(p_xp integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select greatest(1, floor((1 + sqrt(1 + 8 * greatest(p_xp, 0) / 100.0)) / 2)::integer);
$$;

create or replace function public.refresh_user_xp(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_xp integer;
begin
  select coalesce(sum(amount), 0) into v_xp
  from public.xp_events where user_id = p_user_id and revoked_at is null;
  update public.profiles set xp = v_xp, level = public.level_for_xp(v_xp) where id = p_user_id;
end;
$$;

create or replace function public.on_xp_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.refresh_user_xp(new.user_id);
  return null;
end;
$$;

create trigger xp_events_refresh after insert or update on public.xp_events
  for each row execute function public.on_xp_event();

create table public.badges (
  key text primary key,
  name_vi text not null,
  name_en text not null,
  description_vi text,
  description_en text,
  icon text
);

create table public.user_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  badge_key text not null references public.badges (key) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_key)
);

-- label_expert: Chuyên gia theo label và thành phố. explorer: Người chơi đa hệ. big_spender: Người chơi đại gia.
create type public.title_type as enum ('label_expert', 'explorer', 'big_spender');

create table public.user_titles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title_type public.title_type not null,
  label_id uuid references public.labels (id) on delete cascade,
  city text,
  tier smallint not null default 1,
  awarded_at timestamptz not null default now(),
  check (title_type <> 'label_expert' or label_id is not null)
);

create unique index user_titles_unique_idx on public.user_titles (
  user_id, title_type, coalesce(label_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(city, '')
);

-- Điểm uy tín theo từng label và thành phố (nền cho danh hiệu Chuyên gia).
create table public.reputation_scores (
  user_id uuid not null references public.profiles (id) on delete cascade,
  label_id uuid not null references public.labels (id) on delete cascade,
  city text not null,
  score numeric(10, 2) not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, label_id, city)
);

-- Chuyên gia local cho du khách. Miễn phí trong MVP, không thoả thuận trả tiền trong app.
create table public.expert_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  city text not null,
  languages text[] not null default array['vi'],
  bio text check (char_length(bio) <= 1000),
  accepting_requests boolean not null default false,
  -- Chuyên gia đầu tiên do CK mời; sau đó cần danh hiệu Chuyên gia.
  invited_by uuid references public.profiles (id) on delete set null,
  helped_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger expert_profiles_updated_at before update on public.expert_profiles
  for each row execute function public.set_updated_at();

create table public.quests (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  week_start date not null,
  title_vi text not null,
  title_en text not null,
  -- Ví dụ {"type":"checkin","label":"specialty","count":3}
  target jsonb not null,
  xp_reward integer not null default 50,
  unique (key, week_start)
);

-- Bảng xếp hạng tuần theo thành phố, tính lại bằng pg_cron. Xếp hạng giữa bạn bè tính trực tiếp.
create table public.leaderboard_weekly (
  week_start date not null,
  city text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  xp integer not null,
  rank integer not null,
  primary key (week_start, city, user_id)
);

-- RLS -----------------------------------------------------------------------

alter table public.xp_events enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.user_titles enable row level security;
alter table public.reputation_scores enable row level security;
alter table public.expert_profiles enable row level security;
alter table public.quests enable row level security;
alter table public.leaderboard_weekly enable row level security;

-- XP chỉ ghi bởi hàm hệ thống (security definer) hoặc service role.
create policy xp_events_select on public.xp_events for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy xp_events_revoke on public.xp_events for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy badges_select on public.badges for select to anon, authenticated using (true);
create policy badges_admin on public.badges for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy user_badges_select on public.user_badges for select to authenticated using (true);
create policy user_titles_select on public.user_titles for select to authenticated using (true);
create policy reputation_scores_select on public.reputation_scores for select to authenticated using (true);
create policy quests_select on public.quests for select to authenticated using (true);
create policy leaderboard_select on public.leaderboard_weekly for select to authenticated using (true);

create policy expert_profiles_select on public.expert_profiles for select to authenticated using (true);
create policy expert_profiles_own on public.expert_profiles for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
-- Tạo hồ sơ chuyên gia: admin (mời) hoặc người đã có danh hiệu Chuyên gia.
create policy expert_profiles_insert on public.expert_profiles for insert to authenticated
  with check (
    public.is_admin()
    or (user_id = auth.uid() and exists (
      select 1 from public.user_titles t where t.user_id = auth.uid() and t.title_type = 'label_expert'))
  );
