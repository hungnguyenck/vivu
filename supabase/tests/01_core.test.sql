-- Kiểm tra RLS, RPC và luật nghiệp vụ chính. Chạy trong một transaction rồi rollback.
\set QUIET on
begin;

create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FAIL: %', msg; end if;
  raise notice 'ok: %', msg;
end $$;

-- Người dùng mẫu. Hồ sơ tạo tự động qua trigger. Đặt tài khoản cũ hơn 3 ngày để phiếu có trọng số.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'alice@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'bob@example.com'),
  ('00000000-0000-0000-0000-00000000000c', 'carol@example.com'),
  ('00000000-0000-0000-0000-0000000000ad', 'admin@example.com');
update public.profiles set created_at = now() - interval '30 days';
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000ad';
select pg_temp.ok((select count(*) from public.profiles) = 4, 'trigger tạo hồ sơ cho tài khoản mới');

-- Quán mẫu cạnh Hồ Gươm, một quán đang chờ duyệt.
insert into public.places (id, slug, name, kind, status, location, address, city) values
  ('10000000-0000-0000-0000-000000000001', 'cafe-dinh', 'Cà phê Đinh', 'cafe', 'published',
    extensions.st_point(105.8530, 21.0330)::extensions.geography, '13 Đinh Tiên Hoàng', 'Hà Nội'),
  ('10000000-0000-0000-0000-000000000002', 'pho-xa', 'Phở Xa', 'eatery', 'published',
    extensions.st_point(105.8700, 21.0400)::extensions.geography, 'Long Biên', 'Hà Nội'),
  ('10000000-0000-0000-0000-000000000003', 'quan-cho-duyet', 'Quán chờ duyệt', 'cafe', 'pending',
    extensions.st_point(105.8542, 21.0285)::extensions.geography, null, 'Hà Nội');

-- Giờ mở cửa qua nửa đêm.
insert into public.opening_hours (place_id, weekday, opens, closes)
select '10000000-0000-0000-0000-000000000001', d, '18:00', '02:00' from generate_series(0, 6) d;
select pg_temp.ok(public.place_is_open('10000000-0000-0000-0000-000000000001', '2026-12-08 17:30+00'), 'mở lúc 00:30 giờ VN (qua nửa đêm)');
select pg_temp.ok(not public.place_is_open('10000000-0000-0000-0000-000000000001', '2026-12-08 05:00+00'), 'đóng lúc 12:00 giờ VN');
select pg_temp.ok(public.vn_unaccent('Đinh Tiên Hoàng') = 'dinh tien hoang', 'bỏ dấu cả chữ đ');

-- ===== Khách chưa đăng nhập =====
set local role anon;
select pg_temp.ok(
  (select count(*) from public.nearby_places(21.0285, 105.8542, 1000)) = 1,
  'anon: nearby_places 1 km trả 1 quán đã duyệt');
select pg_temp.ok(
  (select count(*) from public.nearby_places(21.0285, 105.8542, 5000)) = 2,
  'anon: nearby_places 5 km trả 2 quán');
select pg_temp.ok(public.get_place('cafe-dinh') ->> 'name' = 'Cà phê Đinh', 'anon: get_place đọc được quán đã duyệt');
select pg_temp.ok(public.get_place('quan-cho-duyet') is null, 'anon: không đọc được quán chờ duyệt');
select pg_temp.ok((select count(*) from public.search_places('cafe dinh')) >= 1, 'anon: tìm không dấu ra quán có dấu');
do $$ begin
  perform 1 from public.places;
  raise exception 'FAIL: anon select trực tiếp bảng places';
exception when insufficient_privilege then raise notice 'ok: anon không select trực tiếp bảng places';
end $$;
do $$ begin
  perform public.check_in('10000000-0000-0000-0000-000000000001', 21.0330, 105.8530);
  raise exception 'FAIL: anon gọi được check_in';
exception when insufficient_privilege then raise notice 'ok: anon không gọi được check_in';
end $$;
reset role;

-- ===== Alice =====
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);

select pg_temp.ok((select count(*) from public.places) = 2, 'user chỉ thấy quán đã duyệt (không thấy quán chờ của người khác)');

-- Không tự nâng quyền.
update public.profiles set role = 'admin', xp = 99999 where id = auth.uid();
select pg_temp.ok((select role = 'user' and xp = 0 from public.profiles where id = auth.uid()), 'user không tự đổi role và xp');

-- Không tự gắn tích xanh.
update public.places set is_verified = true where id = '10000000-0000-0000-0000-000000000001';
select pg_temp.ok(not (select is_verified from public.places where id = '10000000-0000-0000-0000-000000000001'), 'user không tự gắn tích xanh');

-- Check-in: quá xa bị từ chối, đúng chỗ thì được, một lần một ngày, có XP.
do $$ begin
  perform public.check_in('10000000-0000-0000-0000-000000000001', 21.0500, 105.8530);
  raise exception 'FAIL: check-in cách 2 km vẫn được';
exception when others then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'ok: check-in quá 150 m bị từ chối (%)', sqlerrm;
end $$;
select pg_temp.ok(public.check_in('10000000-0000-0000-0000-000000000001', 21.0331, 105.8531) is not null, 'check-in trong 150 m thành công');
do $$ begin
  perform public.check_in('10000000-0000-0000-0000-000000000001', 21.0331, 105.8531);
  raise exception 'FAIL: check-in hai lần một ngày';
exception when others then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'ok: check-in lần hai trong ngày bị từ chối';
end $$;
select pg_temp.ok((select xp from public.profiles where id = auth.uid()) = 10, 'check-in cộng 10 XP');
do $$ begin
  update public.xp_events set amount = 1000;
  if found then raise exception 'FAIL: sửa được sổ XP'; end if;
  raise notice 'ok: không sửa được sổ XP';
exception when others then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'ok: không sửa được sổ XP (%)', sqlerrm;
end $$;

-- Chat: chưa là bạn thì không nhắn được.
do $$ begin
  perform public.start_direct_conversation('00000000-0000-0000-0000-00000000000b');
  raise exception 'FAIL: nhắn người lạ';
exception when insufficient_privilege then raise notice 'ok: không nhắn được người chưa là bạn';
end $$;
insert into public.friendships (requester_id, addressee_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000b');
reset role;

-- ===== Bob chấp nhận kết bạn =====
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
update public.friendships set status = 'accepted', responded_at = now()
where requester_id = '00000000-0000-0000-0000-00000000000a' and addressee_id = auth.uid();
select pg_temp.ok(public.are_friends(auth.uid(), '00000000-0000-0000-0000-00000000000a'), 'bob và alice là bạn');
select public.start_direct_conversation('00000000-0000-0000-0000-00000000000a') as conv_id \gset
insert into public.messages (conversation_id, sender_id, body) values (:'conv_id', auth.uid(), 'Đi cà phê không?');
reset role;

-- ===== Carol không đọc được tin nhắn của người khác =====
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
select pg_temp.ok((select count(*) from public.messages) = 0, 'người ngoài không đọc được tin nhắn');
reset role;

-- ===== Alice đọc được =====
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
select pg_temp.ok((select count(*) from public.messages) = 1, 'thành viên đọc được tin nhắn');
reset role;

-- ===== Admin không đọc tin nhắn riêng nhưng duyệt được quán =====
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000ad', true);
select pg_temp.ok((select count(*) from public.messages) = 0, 'admin không đọc tin nhắn riêng');
update public.places set status = 'published' where id = '10000000-0000-0000-0000-000000000003';
select pg_temp.ok((select status = 'published' from public.places where id = '10000000-0000-0000-0000-000000000003'), 'admin duyệt quán');
reset role;
select pg_temp.ok((select count(*) from public.audit_log where table_name = 'places') >= 1, 'thao tác duyệt quán được ghi audit_log');

-- ===== Label cộng đồng: đủ 5 trọng số và 70% đồng ý thì xác nhận =====
insert into public.label_votes (place_id, label_id, user_id, agree)
select '10000000-0000-0000-0000-000000000001', l.id, u.id, true
from public.labels l, public.profiles u where l.key = 'work';
select pg_temp.ok(
  (select confirmed from public.place_labels pl join public.labels l on l.id = pl.label_id
   where pl.place_id = '10000000-0000-0000-0000-000000000001' and l.key = 'work') = false,
  '4 phiếu (trọng số 4) chưa đủ xác nhận');
update public.profiles set reputation = 100 where id = '00000000-0000-0000-0000-00000000000a';
update public.label_votes set agree = true where user_id = '00000000-0000-0000-0000-00000000000a';
select pg_temp.ok(
  (select confirmed from public.place_labels pl join public.labels l on l.id = pl.label_id
   where pl.place_id = '10000000-0000-0000-0000-000000000001' and l.key = 'work') = true,
  'trọng số 5 và 100% đồng ý thì label được xác nhận');
select pg_temp.ok(
  (select count(*) from public.nearby_places(21.0285, 105.8542, 1000, null, array['work'])) = 1,
  'lọc nearby_places theo label đã xác nhận');

-- ===== Storage =====
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
insert into storage.objects (bucket_id, name) values ('place-photos', '00000000-0000-0000-0000-00000000000a/a.jpg');
do $$ begin
  insert into storage.objects (bucket_id, name) values ('place-photos', '00000000-0000-0000-0000-00000000000b/x.jpg');
  raise exception 'FAIL: tải ảnh vào thư mục người khác';
exception when insufficient_privilege then raise notice 'ok: không tải ảnh vào thư mục người khác';
end $$;
reset role;

-- ===== Nhận quán: Carol nộp, admin duyệt thì quán có tích xanh và chủ =====
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
insert into public.place_claims (place_id, user_id, method, evidence_path)
values ('10000000-0000-0000-0000-000000000001', auth.uid(), 'business_license', '00000000-0000-0000-0000-00000000000c/gpkd.jpg');
update public.place_claims set status = 'approved';
select pg_temp.ok((select status = 'pending' from public.place_claims), 'người nộp không tự duyệt nhận quán');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000ad', true);
update public.place_claims set status = 'approved';
reset role;
select pg_temp.ok(
  (select is_verified and owner_id = '00000000-0000-0000-0000-00000000000c' from public.places where id = '10000000-0000-0000-0000-000000000001'),
  'admin duyệt nhận quán thì quán có tích xanh và chủ');
select pg_temp.ok((select evidence_path is null from public.place_claims), 'giấy tờ bị gỡ sau khi duyệt');

rollback;
\echo '✓ 01_core.test.sql'
