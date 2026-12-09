-- Tài khoản, bạn bè, chặn, thiết bị nhận thông báo.

create type public.user_role as enum ('user', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.]{3,30}$'),
  display_name text not null default '' check (char_length(display_name) <= 60),
  avatar_path text,
  locale text not null default 'vi' check (locale in ('vi', 'en')),
  home_city text,
  role public.user_role not null default 'user',
  -- Hồ sơ mặc định chỉ bạn bè xem (rút kinh nghiệm từ Corner, Beli).
  is_private boolean not null default true,
  xp integer not null default 0,
  level integer not null default 1,
  reputation numeric(10, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Quyền admin đọc từ profiles. security definer để dùng được trong policy mà không vòng lặp RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Người dùng không tự đổi role, xp, level, reputation. Chỉ admin hoặc hàm hệ thống.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Chỉ chặn lệnh gọi thẳng từ API. Hàm security definer (cộng XP, tính uy tín) chạy dưới quyền chủ hàm nên được qua.
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    new.role := old.role;
    new.xp := old.xp;
    new.level := old.level;
    new.reputation := old.reputation;
  end if;
  return new;
end;
$$;

create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- Tạo hồ sơ khi có tài khoản mới. Tên người dùng tạm từ email, đổi được sau.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base text := regexp_replace(lower(split_part(coalesce(new.email, 'user'), '@', 1)), '[^a-z0-9_.]', '', 'g');
begin
  if char_length(base) < 3 then
    base := 'user';
  end if;
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    left(base, 22) || '_' || substr(replace(new.id::text, '-', ''), 1, 6),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create type public.friendship_status as enum ('pending', 'accepted');

create table public.friendships (
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

-- Mỗi cặp chỉ một lời mời, theo bất kỳ chiều nào.
create unique index friendships_pair_idx on public.friendships (
  least(requester_id, addressee_id), greatest(requester_id, addressee_id)
);
create index friendships_addressee_idx on public.friendships (addressee_id);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = a and f.addressee_id = b) or (f.requester_id = b and f.addressee_id = a))
  );
$$;

create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.blocks bl
    where (bl.blocker_id = a and bl.blocked_id = b) or (bl.blocker_id = b and bl.blocked_id = a)
  );
$$;

-- Chặn có tác dụng ngay: xoá quan hệ bạn bè hiện có.
create or replace function public.on_block_remove_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.friendships f
  where (f.requester_id = new.blocker_id and f.addressee_id = new.blocked_id)
     or (f.requester_id = new.blocked_id and f.addressee_id = new.blocker_id);
  return new;
end;
$$;

create trigger blocks_remove_friendship after insert on public.blocks
  for each row execute function public.on_block_remove_friendship();

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  token text not null unique,
  platform text not null check (platform in ('ios', 'android', 'web')),
  created_at timestamptz not null default now()
);

create index push_tokens_user_idx on public.push_tokens (user_id);

-- RLS -----------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.push_tokens enable row level security;

-- Hồ sơ: chính mình, bạn bè, hồ sơ công khai, admin. Người đã chặn nhau không thấy nhau.
create policy profiles_select on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or public.is_admin()
    or (
      not public.is_blocked_between(auth.uid(), id)
      and (not is_private or public.are_friends(auth.uid(), id))
    )
  );

create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Danh sách bạn bè chỉ hai người trong cuộc thấy.
create policy friendships_select on public.friendships for select to authenticated
  using (requester_id = auth.uid() or addressee_id = auth.uid());

create policy friendships_request on public.friendships for insert to authenticated
  with check (
    requester_id = auth.uid()
    and status = 'pending'
    and not public.is_blocked_between(requester_id, addressee_id)
  );

-- Chỉ người được mời mới chấp nhận.
create policy friendships_accept on public.friendships for update to authenticated
  using (addressee_id = auth.uid())
  with check (addressee_id = auth.uid());

create policy friendships_delete on public.friendships for delete to authenticated
  using (requester_id = auth.uid() or addressee_id = auth.uid());

create policy blocks_own on public.blocks for all to authenticated
  using (blocker_id = auth.uid())
  with check (blocker_id = auth.uid());

create policy push_tokens_own on public.push_tokens for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
