-- List cafe Hà Nội: nạp đúng, nhãn khớp list, tìm và lọc được.
begin;
create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FAIL: %', msg; end if;
  raise notice 'ok: %', msg;
end $$;

do $$
declare
  n int := (select count(*) from public.places where slug like 'hn-%');
begin
  if n = 0 then
    raise notice 'chưa có quán nào có toạ độ, bỏ qua test list cafe';
    return;
  end if;
  perform pg_temp.ok(n <= 400, 'không quá 400 quán');
  perform pg_temp.ok(not exists (
    select 1 from public.places where slug like 'hn-%'
      and (kind <> 'cafe' or city <> 'Hà Nội' or source <> 'import' or status <> 'published' or is_verified)
  ), 'quán nhập là cafe Hà Nội, nguồn import, chưa tích xanh');
  perform pg_temp.ok(not exists (
    select 1 from public.places where slug like 'hn-%'
      and not extensions.st_dwithin(location, extensions.st_makepoint(105.85, 21.03)::extensions.geography, 40000)
  ), 'toạ độ đều trong khoảng 40 km quanh trung tâm Hà Nội');
  perform pg_temp.ok(not exists (
    select 1 from public.places where slug like 'hn-%' and name ~ ' – '
  ), 'quán chuỗi hiện tên thương hiệu, không kèm địa chỉ');
  perform pg_temp.ok(exists (
    select 1 from public.place_labels pl join public.labels l on l.id = pl.label_id
    join public.places p on p.id = pl.place_id
    where p.slug like 'hn-%' and l.key = 'specialty' and pl.confirmed
  ), 'có quán gắn Specialty');
  perform pg_temp.ok(not exists (
    select 1 from public.place_labels pl join public.labels l on l.id = pl.label_id
    join public.places p on p.id = pl.place_id
    join public.label_groups g on g.key = l.group_key
    where p.slug like 'hn-%' and g.source = 'community'
      and pl.confirmed <> (pl.total_weight >= 5 and pl.agree_weight >= 0.7 * pl.total_weight)
  ), 'nhãn cộng đồng nhập vào khớp ngưỡng xác nhận');
end $$;

select (select count(*) from public.places where slug like 'hn-%') = 0 as no_cafes, exists (select 1 from public.places where slug like 'hn-highlands%') as has_highlands \gset
set local role anon;
select pg_temp.ok(:'no_cafes'::boolean or (select count(*) from public.nearby_places(21.0285, 105.8542, 30000, 'cafe')) > 0,
  'anon thấy cafe Hà Nội quanh Hồ Gươm');
select pg_temp.ok(not :'has_highlands'::boolean or (select count(*) from public.search_places('highlands')) > 0,
  'tìm "highlands" ra quán chuỗi');
reset role;
rollback;
\echo '✓ 03_hanoi_cafes.demo.sql'
