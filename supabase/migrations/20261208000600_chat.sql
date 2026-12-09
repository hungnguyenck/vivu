-- Chat 1-1 và nhóm, tự xây trên Supabase Realtime.
-- Ai nhắn được cho ai: bạn bè; khách với chủ quán đã xác minh; du khách với chuyên gia đã đồng ý lời nhờ.
-- Người lạ không nhắn được.

create type public.conversation_kind as enum ('direct', 'group', 'place', 'help');
create type public.member_role as enum ('admin', 'member');

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  kind public.conversation_kind not null,
  title text check (char_length(title) <= 80),
  created_by uuid references public.profiles (id) on delete set null,
  place_id uuid references public.places (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz,
  check (kind <> 'place' or place_id is not null)
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.member_role not null default 'member',
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  primary key (conversation_id, user_id)
);

create index conversation_members_user_idx on public.conversation_members (user_id);

create type public.message_kind as enum ('text', 'image', 'place_card', 'plan');

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  kind public.message_kind not null default 'text',
  body text check (char_length(body) <= 4000),
  place_id uuid references public.places (id) on delete set null,
  photo_path text,
  -- Lịch du khách: danh sách quán do chuyên gia gửi.
  plan_place_ids uuid[],
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index messages_conversation_idx on public.messages (conversation_id, created_at desc);

-- Du khách nhờ chuyên gia; chuyên gia đồng ý thì mới mở chat.
create type public.help_status as enum ('pending', 'accepted', 'declined', 'done');

create table public.help_requests (
  id uuid primary key default gen_random_uuid(),
  traveler_id uuid not null references public.profiles (id) on delete cascade,
  expert_id uuid not null references public.profiles (id) on delete cascade,
  city text not null,
  message text not null check (char_length(message) between 1 and 1000),
  status public.help_status not null default 'pending',
  conversation_id uuid references public.conversations (id) on delete set null,
  rating smallint check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (traveler_id <> expert_id)
);

create index help_requests_expert_idx on public.help_requests (expert_id, status);

create or replace function public.is_conversation_member(p_conversation_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversation_members m
    where m.conversation_id = p_conversation_id and m.user_id = p_user_id
  );
$$;

-- Mở (hoặc lấy lại) cuộc trò chuyện 1-1 với một người bạn.
create or replace function public.start_direct_conversation(p_other uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_id uuid;
begin
  if v_me is null or not public.are_friends(v_me, p_other) or public.is_blocked_between(v_me, p_other) then
    raise exception 'not_friends' using errcode = '42501';
  end if;

  select c.id into v_id
  from public.conversations c
  join public.conversation_members a on a.conversation_id = c.id and a.user_id = v_me
  join public.conversation_members b on b.conversation_id = c.id and b.user_id = p_other
  where c.kind = 'direct'
  limit 1;

  if v_id is null then
    insert into public.conversations (kind, created_by) values ('direct', v_me) returning id into v_id;
    insert into public.conversation_members (conversation_id, user_id) values (v_id, v_me), (v_id, p_other);
  end if;
  return v_id;
end;
$$;

-- Tạo nhóm chat: chỉ thêm được người trong danh sách bạn bè của người tạo.
create or replace function public.create_group_conversation(p_title text, p_member_ids uuid[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_id uuid;
  v_member uuid;
begin
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  foreach v_member in array coalesce(p_member_ids, '{}') loop
    if v_member <> v_me and not public.are_friends(v_me, v_member) then
      raise exception 'member_not_friend' using errcode = '42501';
    end if;
  end loop;

  insert into public.conversations (kind, title, created_by) values ('group', p_title, v_me) returning id into v_id;
  insert into public.conversation_members (conversation_id, user_id, role) values (v_id, v_me, 'admin');
  insert into public.conversation_members (conversation_id, user_id)
    select v_id, m from unnest(p_member_ids) as m where m <> v_me
    on conflict do nothing;
  return v_id;
end;
$$;

-- Khách nhắn chủ quán: chỉ quán đã xác minh.
create or replace function public.start_place_conversation(p_place_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_id uuid;
begin
  select owner_id into v_owner from public.places where id = p_place_id and is_verified and deleted_at is null;
  if v_me is null or v_owner is null or v_owner = v_me or public.is_blocked_between(v_me, v_owner) then
    raise exception 'place_not_messageable' using errcode = '42501';
  end if;

  select c.id into v_id
  from public.conversations c
  join public.conversation_members m on m.conversation_id = c.id and m.user_id = v_me
  where c.kind = 'place' and c.place_id = p_place_id
  limit 1;

  if v_id is null then
    insert into public.conversations (kind, place_id, created_by) values ('place', p_place_id, v_me) returning id into v_id;
    insert into public.conversation_members (conversation_id, user_id) values (v_id, v_me), (v_id, v_owner);
  end if;
  return v_id;
end;
$$;

-- Chuyên gia trả lời lời nhờ. Đồng ý thì mở chat với du khách.
create or replace function public.respond_help_request(p_request_id uuid, p_accept boolean)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_req public.help_requests;
  v_id uuid;
begin
  select * into v_req from public.help_requests where id = p_request_id for update;
  if v_req.id is null or v_req.expert_id <> auth.uid() or v_req.status <> 'pending' then
    raise exception 'request_not_pending' using errcode = '42501';
  end if;

  if not p_accept then
    update public.help_requests set status = 'declined', responded_at = now() where id = p_request_id;
    return null;
  end if;

  insert into public.conversations (kind, created_by) values ('help', v_req.expert_id) returning id into v_id;
  insert into public.conversation_members (conversation_id, user_id)
    values (v_id, v_req.expert_id), (v_id, v_req.traveler_id);
  update public.help_requests
    set status = 'accepted', responded_at = now(), conversation_id = v_id
    where id = p_request_id;
  return v_id;
end;
$$;

-- Tài khoản mới (dưới 3 ngày) tối đa 30 tin mỗi giờ. Cập nhật last_message_at.
create or replace function public.on_message_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_created timestamptz;
begin
  select created_at into v_created from public.profiles where id = new.sender_id;
  if v_created > now() - interval '3 days' and (
    select count(*) from public.messages
    where sender_id = new.sender_id and created_at > now() - interval '1 hour'
  ) >= 30 then
    raise exception 'message_rate_limit' using errcode = 'P0001';
  end if;
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_before_insert before insert on public.messages
  for each row execute function public.on_message_insert();

-- RLS -----------------------------------------------------------------------
-- Tin nhắn là dữ liệu riêng tư: chỉ thành viên cuộc trò chuyện đọc được, admin cũng không đọc.

alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.help_requests enable row level security;

create policy conversations_select on public.conversations for select to authenticated
  using (public.is_conversation_member(id));
create policy conversations_update on public.conversations for update to authenticated
  using (exists (
    select 1 from public.conversation_members m
    where m.conversation_id = conversations.id and m.user_id = auth.uid() and m.role = 'admin'));

create policy members_select on public.conversation_members for select to authenticated
  using (public.is_conversation_member(conversation_id));
-- Quản trị nhóm thêm bạn của mình vào nhóm.
create policy members_insert on public.conversation_members for insert to authenticated
  with check (
    exists (
      select 1 from public.conversations c
      join public.conversation_members m on m.conversation_id = c.id
      where c.id = conversation_members.conversation_id
        and c.kind = 'group' and m.user_id = auth.uid() and m.role = 'admin')
    and public.are_friends(auth.uid(), conversation_members.user_id)
  );
create policy members_update_own on public.conversation_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- Rời nhóm, hoặc quản trị mời ra.
create policy members_delete on public.conversation_members for delete to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.conversation_members m
      where m.conversation_id = conversation_members.conversation_id
        and m.user_id = auth.uid() and m.role = 'admin')
  );

create policy messages_select on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id));
create policy messages_insert on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id));
create policy messages_soft_delete_own on public.messages for update to authenticated
  using (sender_id = auth.uid()) with check (sender_id = auth.uid());

create policy help_requests_select on public.help_requests for select to authenticated
  using (traveler_id = auth.uid() or expert_id = auth.uid() or public.is_admin());
-- Chỉ gửi lời nhờ cho chuyên gia đang bật nhận hỏi.
create policy help_requests_insert on public.help_requests for insert to authenticated
  with check (
    traveler_id = auth.uid()
    and status = 'pending'
    and exists (select 1 from public.expert_profiles e where e.user_id = expert_id and e.accepting_requests)
    and not public.is_blocked_between(traveler_id, expert_id)
  );
-- Du khách chấm điểm sau khi được giúp.
create policy help_requests_rate on public.help_requests for update to authenticated
  using (traveler_id = auth.uid() and status in ('accepted', 'done'))
  with check (traveler_id = auth.uid());

-- Realtime: phát tin nhắn mới tới máy đang mở app (RLS vẫn áp dụng).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;
