-- Dữ liệu demo nạp đủ và RPC công khai trả ra như app cần.
begin;
create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FAIL: %', msg; end if;
  raise notice 'ok: %', msg;
end $$;

select pg_temp.ok((select count(*) from public.places where slug like 'demo-%') = 14, 'đủ 14 quán và spot mẫu');
set local role anon;
select pg_temp.ok((select count(*) from public.nearby_places(21.0285, 105.8542, 5000)) >= 11, 'anon thấy quán mẫu trong 5 km quanh Hồ Gươm');
select pg_temp.ok((select count(*) from public.nearby_places(21.0285, 105.8542, 5000, 'cafe', array['work','wifi'])) = 2, 'lọc cafe + làm việc + wifi ra 2 quán');
select pg_temp.ok((select count(*) from public.search_places('pho bo')) >= 1, 'tìm "pho bo" không dấu ra phở');
select pg_temp.ok(jsonb_array_length(public.get_place('demo-spot-cau-long-bien') -> 'labels') = 5, 'trang spot có đủ 5 label');
reset role;
rollback;
\echo '✓ 02_demo.demo.sql'
