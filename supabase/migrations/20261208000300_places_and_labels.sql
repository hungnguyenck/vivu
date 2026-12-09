-- Quán, spot, label, nhận quán, nhập quán, list, quán đã lưu.

create type public.place_kind as enum ('cafe', 'restaurant', 'eatery', 'bar', 'dessert', 'spot', 'attraction');
create type public.place_status as enum ('pending', 'published', 'rejected', 'closed');
create type public.place_source as enum ('user', 'import', 'staff', 'owner');
create type public.price_band as enum ('under_50k', '50k_150k', '150k_400k', 'over_400k');

create table public.places (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,100}$'),
  name text not null check (char_length(name) between 1 and 120),
  kind public.place_kind not null,
  status public.place_status not null default 'pending',
  -- Toạ độ người dùng ghim hoặc xác nhận. Từ 1/7/2025 lưu cả địa chỉ mới (34 tỉnh) và địa chỉ cũ để tìm theo cả hai.
  location extensions.geography(point, 4326) not null,
  address text,
  address_old text,
  city text not null,
  phone text,
  website text,
  description text,
  description_en text,
  price_band public.price_band,
  -- Spot: giờ đẹp nhất, có đèn, chỗ gửi xe, phí sân.
  best_time_note text,
  is_verified boolean not null default false,
  owner_id uuid references public.profiles (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  source public.place_source not null default 'user',
  cover_photo_path text,
  last_verified_at timestamptz,
  search_name text generated always as (public.vn_unaccent(name)) stored,
  search_address text generated always as (public.vn_unaccent(coalesce(address, '') || ' ' || coalesce(address_old, ''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  -- Spot không có chủ nên không có tích xanh.
  check (not (kind = 'spot' and is_verified))
);

create index places_location_idx on public.places using gist (location);
create index places_search_name_idx on public.places using gin (search_name extensions.gin_trgm_ops);
create index places_search_address_idx on public.places using gin (search_address extensions.gin_trgm_ops);
create index places_status_kind_idx on public.places (status, kind) where deleted_at is null;
create index places_city_idx on public.places (city);

create trigger places_updated_at before update on public.places
  for each row execute function public.set_updated_at();

-- Giờ mở cửa theo giờ Việt Nam. closes < opens nghĩa là mở qua nửa đêm.
create table public.opening_hours (
  place_id uuid not null references public.places (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6), -- 0 = Chủ nhật
  opens time not null,
  closes time not null,
  primary key (place_id, weekday, opens)
);

create or replace function public.place_is_open(p_place_id uuid, p_at timestamptz default now())
returns boolean
language sql
stable
set search_path = ''
as $$
  with t as (
    select (p_at at time zone 'Asia/Ho_Chi_Minh') as local_ts
  ), today as (
    select extract(dow from local_ts)::smallint as dow, local_ts::time as tod from t
  )
  select case
    when not exists (select 1 from public.opening_hours h where h.place_id = p_place_id) then null
    else exists (
      select 1
      from public.opening_hours h, today
      where h.place_id = p_place_id
        and (
          (h.weekday = today.dow and h.opens <= h.closes and today.tod >= h.opens and today.tod < h.closes)
          or (h.weekday = today.dow and h.opens > h.closes and today.tod >= h.opens)
          or (h.weekday = (today.dow + 6) % 7 and h.opens > h.closes and today.tod < h.closes)
        )
    )
  end;
$$;

-- Label --------------------------------------------------------------------

create type public.label_source as enum ('staff', 'community');

create table public.label_groups (
  key text primary key,
  name_vi text not null,
  name_en text not null,
  -- staff: đội ngũ gắn, người dùng chỉ xác nhận. community: lấy từ phiếu có trọng số.
  source public.label_source not null,
  sort smallint not null default 0
);

create table public.labels (
  id uuid primary key default gen_random_uuid(),
  group_key text not null references public.label_groups (key) on update cascade,
  key text not null unique check (key ~ '^[a-z0-9_]{2,40}$'),
  name_vi text not null,
  name_en text not null,
  -- Định nghĩa nội bộ, ví dụ Specialty: rõ nguồn hạt, rang trong 4 tuần, pha thủ công.
  definition_vi text,
  definition_en text,
  applies_to public.place_kind[],
  sort smallint not null default 0,
  is_active boolean not null default true
);

create index labels_group_idx on public.labels (group_key);

create table public.place_labels (
  place_id uuid not null references public.places (id) on delete cascade,
  label_id uuid not null references public.labels (id) on delete cascade,
  -- Label đội ngũ: true khi gắn. Label cộng đồng: true khi đủ ngưỡng phiếu.
  confirmed boolean not null default false,
  agree_weight numeric(10, 2) not null default 0,
  total_weight numeric(10, 2) not null default 0,
  added_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (place_id, label_id)
);

create index place_labels_label_idx on public.place_labels (label_id) where confirmed;

create trigger place_labels_updated_at before update on public.place_labels
  for each row execute function public.set_updated_at();

create table public.label_votes (
  place_id uuid not null references public.places (id) on delete cascade,
  label_id uuid not null references public.labels (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  agree boolean not null,
  weight numeric(6, 2) not null default 0,
  created_at timestamptz not null default now(),
  primary key (place_id, label_id, user_id)
);

-- Ngưỡng hiện label cộng đồng: tổng trọng số >= 5 và >= 70% đồng ý.
create or replace function public.recompute_place_label(p_place_id uuid, p_label_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agree numeric;
  v_total numeric;
  v_source public.label_source;
begin
  select g.source into v_source
  from public.labels l join public.label_groups g on g.key = l.group_key
  where l.id = p_label_id;

  select coalesce(sum(weight) filter (where agree), 0), coalesce(sum(weight), 0)
  into v_agree, v_total
  from public.label_votes
  where place_id = p_place_id and label_id = p_label_id;

  insert into public.place_labels (place_id, label_id, confirmed, agree_weight, total_weight)
  values (p_place_id, p_label_id, false, v_agree, v_total)
  on conflict (place_id, label_id) do update
    set agree_weight = excluded.agree_weight,
        total_weight = excluded.total_weight;

  -- Label đội ngũ giữ nguyên trạng thái do đội ngũ đặt; phiếu chỉ để đội ngũ xem lại.
  if v_source = 'community' then
    update public.place_labels
    set confirmed = (v_total >= 5 and v_agree >= 0.7 * v_total)
    where place_id = p_place_id and label_id = p_label_id;
  end if;
end;
$$;

-- Trọng số phiếu theo điểm uy tín. Tài khoản dưới 3 ngày tuổi: phiếu chưa tính.
create or replace function public.label_vote_before()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rep numeric;
  v_created timestamptz;
begin
  select reputation, created_at into v_rep, v_created from public.profiles where id = new.user_id;
  if v_created > now() - interval '3 days' then
    new.weight := 0;
  else
    new.weight := least(5, 1 + greatest(coalesce(v_rep, 0), 0) / 100.0);
  end if;
  return new;
end;
$$;

create or replace function public.label_vote_after()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.recompute_place_label(coalesce(new.place_id, old.place_id), coalesce(new.label_id, old.label_id));
  return null;
end;
$$;

create trigger label_votes_weight before insert or update on public.label_votes
  for each row execute function public.label_vote_before();
create trigger label_votes_recompute after insert or update or delete on public.label_votes
  for each row execute function public.label_vote_after();

-- Nhận quán -----------------------------------------------------------------

create type public.claim_method as enum ('business_license', 'onsite_code', 'fanpage_code');
create type public.review_status as enum ('pending', 'approved', 'rejected');

create table public.place_claims (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  method public.claim_method not null,
  -- Ảnh giấy tờ nằm trong bucket claim-docs, chỉ admin xem, xoá ngay sau khi duyệt.
  evidence_path text,
  onsite_code text,
  status public.review_status not null default 'pending',
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

create unique index place_claims_one_open_idx on public.place_claims (place_id, user_id) where status = 'pending';

-- Duyệt nhận quán: gắn chủ, bật tích xanh, bỏ đường dẫn giấy tờ (file xoá bằng CMS hoặc Edge Function).
create or replace function public.on_claim_decided()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status <> old.status and new.status in ('approved', 'rejected') then
    new.reviewed_at := now();
    new.reviewed_by := coalesce(new.reviewed_by, auth.uid());
    new.evidence_path := null;
    if new.status = 'approved' then
      update public.places set owner_id = new.user_id, is_verified = true where id = new.place_id;
    end if;
  end if;
  return new;
end;
$$;

create trigger place_claims_decided before update on public.place_claims
  for each row execute function public.on_claim_decided();

-- Nhập quán từ link hoặc ảnh ---------------------------------------------------

create type public.import_source as enum ('google_maps', 'facebook', 'instagram', 'tiktok', 'photo', 'sheet');
create type public.import_status as enum ('pending', 'matched', 'created', 'failed');

create table public.place_imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  source public.import_source not null,
  source_url text,
  -- Chỉ tên, địa chỉ, toạ độ đọc được. Không chép ảnh, review của nền tảng khác.
  extracted jsonb not null default '{}'::jsonb,
  matched_place_id uuid references public.places (id) on delete set null,
  created_place_id uuid references public.places (id) on delete set null,
  status public.import_status not null default 'pending',
  error text,
  created_at timestamptz not null default now()
);

create index place_imports_user_day_idx on public.place_imports (user_id, created_at);

-- Mỗi người tối đa 30 lượt nhập mỗi ngày để tránh spam. Admin và nhập từ Sheet không giới hạn.
create or replace function public.limit_place_imports()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.source <> 'sheet' and not public.is_admin() and (
    select count(*) from public.place_imports
    where user_id = new.user_id and created_at >= (public.vn_today()::timestamp at time zone 'Asia/Ho_Chi_Minh')
  ) >= 30 then
    raise exception 'import_daily_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger place_imports_limit before insert on public.place_imports
  for each row execute function public.limit_place_imports();

-- List và quán đã lưu -------------------------------------------------------

create type public.visibility as enum ('public', 'friends', 'private');

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete cascade,
  title_vi text not null,
  title_en text,
  description text,
  visibility public.visibility not null default 'private',
  is_editorial boolean not null default false,
  -- List chuyên sâu cho subscription bản 1.1.
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lists_updated_at before update on public.lists
  for each row execute function public.set_updated_at();

create table public.list_items (
  list_id uuid not null references public.lists (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  note text,
  position integer not null default 0,
  primary key (list_id, place_id)
);

create table public.saved_places (
  user_id uuid not null references public.profiles (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

-- RLS -----------------------------------------------------------------------
-- Khoá ẩn danh (anon) nằm sẵn trong app nên không được đọc thẳng bảng quán.
-- Khách chưa đăng nhập đọc qua các hàm nearby_places, search_places, get_place (giới hạn số dòng).

alter table public.places enable row level security;
alter table public.opening_hours enable row level security;
alter table public.label_groups enable row level security;
alter table public.labels enable row level security;
alter table public.place_labels enable row level security;
alter table public.label_votes enable row level security;
alter table public.place_claims enable row level security;
alter table public.place_imports enable row level security;
alter table public.lists enable row level security;
alter table public.list_items enable row level security;
alter table public.saved_places enable row level security;

create policy places_select on public.places for select to authenticated
  using (
    (status in ('published', 'closed') and deleted_at is null)
    or created_by = auth.uid()
    or owner_id = auth.uid()
    or public.is_admin()
  );

-- Người dùng tạo quán: luôn vào hàng chờ, chưa xác minh.
create policy places_insert on public.places for insert to authenticated
  with check (
    created_by = auth.uid()
    and (public.is_admin() or (status = 'pending' and not is_verified and owner_id is null))
  );

-- Chủ quán đã xác minh sửa thông tin quán; admin sửa mọi thứ.
create policy places_update on public.places for update to authenticated
  using (public.is_admin() or (owner_id = auth.uid() and is_verified))
  with check (public.is_admin() or (owner_id = auth.uid() and is_verified));

-- Chủ quán không tự đổi trạng thái, tích xanh, chủ sở hữu.
create or replace function public.protect_place_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Chỉ chặn lệnh gọi thẳng từ API. Trigger duyệt nhận quán chạy dưới quyền chủ hàm nên được qua.
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    new.status := old.status;
    new.is_verified := old.is_verified;
    new.owner_id := old.owner_id;
    new.created_by := old.created_by;
    new.source := old.source;
    new.slug := old.slug;
  end if;
  return new;
end;
$$;

create trigger places_protect before update on public.places
  for each row execute function public.protect_place_columns();

create policy opening_hours_select on public.opening_hours for select to authenticated using (true);
create policy opening_hours_write on public.opening_hours for all to authenticated
  using (public.is_admin() or exists (
    select 1 from public.places p where p.id = place_id and p.owner_id = auth.uid() and p.is_verified))
  with check (public.is_admin() or exists (
    select 1 from public.places p where p.id = place_id and p.owner_id = auth.uid() and p.is_verified));

create policy label_groups_select on public.label_groups for select to anon, authenticated using (true);
create policy label_groups_admin on public.label_groups for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy labels_select on public.labels for select to anon, authenticated using (is_active or public.is_admin());
create policy labels_admin on public.labels for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy place_labels_select on public.place_labels for select to authenticated using (true);
-- Chủ quán không sửa label: chỉ admin gắn label đội ngũ; label cộng đồng do trigger phiếu tính.
create policy place_labels_admin on public.place_labels for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy label_votes_select_own on public.label_votes for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy label_votes_write_own on public.label_votes for insert to authenticated
  with check (user_id = auth.uid());
create policy label_votes_update_own on public.label_votes for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy label_votes_delete_own on public.label_votes for delete to authenticated
  using (user_id = auth.uid());

create policy place_claims_select on public.place_claims for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy place_claims_insert on public.place_claims for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
create policy place_claims_admin on public.place_claims for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy place_imports_select on public.place_imports for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy place_imports_insert on public.place_imports for insert to authenticated
  with check (user_id = auth.uid());
create policy place_imports_admin on public.place_imports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy lists_select on public.lists for select to authenticated
  using (
    owner_id = auth.uid()
    or public.is_admin()
    or visibility = 'public'
    or (visibility = 'friends' and public.are_friends(auth.uid(), owner_id))
  );
create policy lists_write_own on public.lists for all to authenticated
  using (owner_id = auth.uid() or public.is_admin())
  with check ((owner_id = auth.uid() and not is_editorial and not is_premium) or public.is_admin());

create policy list_items_select on public.list_items for select to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id));
create policy list_items_write on public.list_items for all to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and (l.owner_id = auth.uid() or public.is_admin())))
  with check (exists (select 1 from public.lists l where l.id = list_id and (l.owner_id = auth.uid() or public.is_admin())));

create policy saved_places_own on public.saved_places for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
