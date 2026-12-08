-- Hàm đọc công khai cho app và web. Khách chưa đăng nhập (anon) chỉ đọc qua đây, có giới hạn số dòng.
-- Giới hạn lượt gọi theo IP và máy sẽ đặt ở Edge Function phía trước khi ra mắt.

create or replace function public.nearby_places(
  p_lat double precision,
  p_lng double precision,
  p_radius_m integer default 1000,
  p_kind public.place_kind default null,
  p_label_keys text[] default null,
  p_open_now boolean default false,
  p_limit integer default 50
)
returns table (
  id uuid,
  slug text,
  name text,
  kind public.place_kind,
  address text,
  lat double precision,
  lng double precision,
  distance_m double precision,
  is_verified boolean,
  is_open_now boolean,
  cover_photo_path text,
  label_keys text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  with origin as (
    select extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography as g
  )
  select
    p.id, p.slug, p.name, p.kind, p.address,
    extensions.st_y(p.location::extensions.geometry) as lat,
    extensions.st_x(p.location::extensions.geometry) as lng,
    extensions.st_distance(p.location, origin.g) as distance_m,
    p.is_verified,
    public.place_is_open(p.id) as is_open_now,
    p.cover_photo_path,
    coalesce((
      select array_agg(l.key order by l.sort)
      from public.place_labels pl join public.labels l on l.id = pl.label_id
      where pl.place_id = p.id and pl.confirmed
    ), '{}') as label_keys
  from public.places p, origin
  where p.status = 'published'
    and p.deleted_at is null
    and extensions.st_dwithin(p.location, origin.g, least(greatest(p_radius_m, 100), 20000))
    and (p_kind is null or p.kind = p_kind)
    and (not p_open_now or public.place_is_open(p.id) is true)
    -- Mọi label được chọn đều phải có (lọc kết hợp, ví dụ Specialty + Làm việc + Mở khuya).
    and (
      p_label_keys is null or cardinality(p_label_keys) = 0 or (
        select count(distinct l.key)
        from public.place_labels pl join public.labels l on l.id = pl.label_id
        where pl.place_id = p.id and pl.confirmed and l.key = any (p_label_keys)
      ) = cardinality(p_label_keys)
    )
  order by distance_m
  limit least(greatest(p_limit, 1), 50);
$$;

-- Tìm bằng chữ theo tên, địa chỉ, label. Gõ không dấu vẫn ra ("pho bo" ra "phở bò").
create or replace function public.search_places(
  p_query text,
  p_city text default null,
  p_lat double precision default null,
  p_lng double precision default null,
  p_limit integer default 30
)
returns table (
  id uuid,
  slug text,
  name text,
  kind public.place_kind,
  address text,
  lat double precision,
  lng double precision,
  distance_m double precision,
  is_verified boolean,
  is_open_now boolean,
  cover_photo_path text,
  label_keys text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select public.vn_unaccent(trim(p_query)) as text
  ), origin as (
    select case when p_lat is null or p_lng is null then null
      else extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography end as g
  ), label_hits as (
    select pl.place_id
    from public.place_labels pl join public.labels l on l.id = pl.label_id, q
    where pl.confirmed
      and (public.vn_unaccent(l.name_vi) like '%' || q.text || '%' or lower(l.name_en) like '%' || q.text || '%')
  )
  select
    p.id, p.slug, p.name, p.kind, p.address,
    extensions.st_y(p.location::extensions.geometry),
    extensions.st_x(p.location::extensions.geometry),
    case when origin.g is null then null else extensions.st_distance(p.location, origin.g) end,
    p.is_verified,
    public.place_is_open(p.id),
    p.cover_photo_path,
    coalesce((
      select array_agg(l.key order by l.sort)
      from public.place_labels pl join public.labels l on l.id = pl.label_id
      where pl.place_id = p.id and pl.confirmed
    ), '{}')
  from public.places p, q, origin
  where char_length(q.text) >= 2
    and p.status = 'published'
    and p.deleted_at is null
    and (p_city is null or p.city = p_city)
    and (
      p.search_name operator(extensions.%) q.text
      or p.search_name like '%' || q.text || '%'
      or p.search_address like '%' || q.text || '%'
      or p.id in (select place_id from label_hits)
    )
  order by
    (p.search_name like q.text || '%') desc,
    extensions.similarity(p.search_name, q.text) desc,
    case when origin.g is null then 0 else extensions.st_distance(p.location, origin.g) end
  limit least(greatest(p_limit, 1), 50);
$$;

-- Trang quán theo đường dẫn. Trả JSON khớp kiểu PlaceDetail trong packages/shared.
create or replace function public.get_place(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id,
    'slug', p.slug,
    'name', p.name,
    'kind', p.kind,
    'address', p.address,
    'lat', extensions.st_y(p.location::extensions.geometry),
    'lng', extensions.st_x(p.location::extensions.geometry),
    'distance_m', null,
    'is_verified', p.is_verified,
    'is_open_now', public.place_is_open(p.id),
    'cover_photo_path', p.cover_photo_path,
    'description', p.description,
    'phone', p.phone,
    'website', p.website,
    'price_band', p.price_band,
    'best_time_note', p.best_time_note,
    'label_keys', coalesce((
      select jsonb_agg(l.key order by g.sort, l.sort)
      from public.place_labels pl
      join public.labels l on l.id = pl.label_id
      join public.label_groups g on g.key = l.group_key
      where pl.place_id = p.id and pl.confirmed), '[]'::jsonb),
    'labels', coalesce((
      select jsonb_agg(jsonb_build_object('group_key', l.group_key, 'key', l.key, 'name_vi', l.name_vi, 'name_en', l.name_en)
             order by g.sort, l.sort)
      from public.place_labels pl
      join public.labels l on l.id = pl.label_id
      join public.label_groups g on g.key = l.group_key
      where pl.place_id = p.id and pl.confirmed), '[]'::jsonb),
    'photo_paths', coalesce((
      select jsonb_agg(ph.path order by ph.created_at)
      from (select path, created_at from public.photos
            where place_id = p.id and kind = 'place' and status = 'approved' and deleted_at is null
            order by created_at limit 12) ph), '[]'::jsonb)
  )
  from public.places p
  where p.slug = p_slug and p.status in ('published', 'closed') and p.deleted_at is null;
$$;

-- Check-in: máy chủ kiểm tra khoảng cách tới quán (tối đa 150 m), không lưu toạ độ người dùng,
-- mỗi quán 1 lần mỗi ngày, cộng 10 XP.
create or replace function public.check_in(
  p_place_id uuid,
  p_lat double precision,
  p_lng double precision,
  p_photo_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_distance double precision;
  v_id uuid;
begin
  if v_me is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;

  select extensions.st_distance(
    p.location,
    extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography)
  into v_distance
  from public.places p
  where p.id = p_place_id and p.status = 'published' and p.deleted_at is null;

  if v_distance is null then
    raise exception 'place_not_found' using errcode = 'P0002';
  end if;
  if v_distance > 150 then
    raise exception 'too_far_from_place' using errcode = 'P0001';
  end if;
  if p_photo_id is not null and not exists (
    select 1 from public.photos where id = p_photo_id and uploader_id = v_me
  ) then
    raise exception 'photo_not_yours' using errcode = '42501';
  end if;

  insert into public.check_ins (user_id, place_id, distance_m, photo_id)
  values (v_me, p_place_id, round(v_distance)::integer, p_photo_id)
  on conflict (user_id, place_id, checkin_day) do nothing
  returning id into v_id;

  if v_id is null then
    raise exception 'already_checked_in_today' using errcode = 'P0001';
  end if;

  insert into public.xp_events (user_id, amount, reason, ref_table, ref_id)
  values (v_me, 10, 'check_in', 'check_ins', v_id);
  return v_id;
end;
$$;

-- Quyền gọi hàm: mặc định Postgres cho public gọi mọi hàm, nên thu lại rồi cấp đúng chỗ.
revoke execute on all functions in schema public from public, anon;

grant execute on function public.nearby_places(double precision, double precision, integer, public.place_kind, text[], boolean, integer) to anon, authenticated;
grant execute on function public.search_places(text, text, double precision, double precision, integer) to anon, authenticated;
grant execute on function public.get_place(text) to anon, authenticated;
grant execute on function public.vn_unaccent(text) to anon, authenticated;
grant execute on function public.place_is_open(uuid, timestamptz) to anon, authenticated;
grant execute on function public.level_for_xp(integer) to anon, authenticated;

grant execute on function public.check_in(uuid, double precision, double precision, uuid) to authenticated;
grant execute on function public.start_direct_conversation(uuid) to authenticated;
grant execute on function public.create_group_conversation(text, uuid[]) to authenticated;
grant execute on function public.start_place_conversation(uuid) to authenticated;
grant execute on function public.respond_help_request(uuid, boolean) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.are_friends(uuid, uuid) to authenticated;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;
grant execute on function public.is_conversation_member(uuid, uuid) to authenticated;

-- Hàm trigger và hàm nội bộ không ai gọi trực tiếp qua API.
revoke execute on function public.recompute_place_label(uuid, uuid) from authenticated;
revoke execute on function public.refresh_user_xp(uuid) from authenticated;

-- Hàm tạo về sau cũng không tự cấp cho anon.
alter default privileges in schema public revoke execute on functions from public, anon;

-- Khách chưa đăng nhập không đọc thẳng bảng quán, review, ảnh.
revoke select on public.places, public.reviews, public.photos, public.place_labels, public.opening_hours from anon;
