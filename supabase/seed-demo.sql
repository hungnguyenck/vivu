-- Dữ liệu DEMO: quán và spot MẪU để thử app trước khi có dữ liệu thật.
-- Tên có chữ "(mẫu)", slug bắt đầu bằng "demo-". Không phải quán thật đã kiểm chứng.
-- Gỡ toàn bộ khi có dữ liệu thật:
--   delete from public.places where slug like 'demo-%';
-- rồi bỏ dòng "./seed-demo.sql" trong supabase/config.toml.

with v(slug, name, kind, lat, lng, address, city, price, verified, hours, best_time, labels) as (
  values
  ('demo-cafe-specialty-ngo-huyen', 'Cafe Specialty Ngõ Huyện (mẫu)', 'cafe', 21.0298, 105.8489, 'Ngõ Huyện, Hoàn Kiếm', 'Hà Nội', '50k_150k', true, 'day', null, '{specialty,work,quiet,wifi,outlets}'),
  ('demo-cafe-trung-hang-gai', 'Cà phê trứng Hàng Gai (mẫu)', 'cafe', 21.0327, 105.8505, 'Hàng Gai, Hoàn Kiếm', 'Hà Nội', 'under_50k', false, 'day', null, '{egg_coffee,phin,cozy,photo}'),
  ('demo-rooftop-ho-guom', 'Rooftop nhìn Hồ Gươm (mẫu)', 'cafe', 21.0291, 105.8531, 'Đinh Tiên Hoàng, Hoàn Kiếm', 'Hà Nội', '50k_150k', false, 'late', null, '{view,date,photo,aircon}'),
  ('demo-cafe-sach-pho-hue', 'Cafe sách Phố Huế (mẫu)', 'cafe', 21.0168, 105.8510, 'Phố Huế, Hai Bà Trưng', 'Hà Nội', '50k_150k', false, 'day', null, '{quiet,work,wifi,outlets,aircon}'),
  ('demo-pho-bo-bat-dan', 'Phở bò gia truyền Bát Đàn (mẫu)', 'eatery', 21.0335, 105.8466, 'Bát Đàn, Hoàn Kiếm', 'Hà Nội', 'under_50k', false, 'pho', null, '{local_specialty,street_food,motorbike_parking}'),
  ('demo-bun-cha-hang-manh', 'Bún chả Hàng Mành (mẫu)', 'eatery', 21.0326, 105.8478, 'Hàng Mành, Hoàn Kiếm', 'Hà Nội', 'under_50k', false, 'lunch', null, '{local_specialty,street_food,group}'),
  ('demo-oc-dem-ta-hien', 'Ốc đêm Tạ Hiện (mẫu)', 'eatery', 21.0350, 105.8517, 'Tạ Hiện, Hoàn Kiếm', 'Hà Nội', '50k_150k', false, 'night', null, '{late_night,street_food,group}'),
  ('demo-bistro-nha-tho', 'Bistro phố Nhà Thờ (mẫu)', 'restaurant', 21.0288, 105.8494, 'Nhà Thờ, Hoàn Kiếm', 'Hà Nội', '150k_400k', true, 'dinner', null, '{date,cozy,card_payment,vegetarian}'),
  ('demo-bar-bia-thu-cong', 'Bar bia thủ công Phố cổ (mẫu)', 'bar', 21.0345, 105.8520, 'Mã Mây, Hoàn Kiếm', 'Hà Nội', '150k_400k', false, 'bar', null, '{craft_beer,music,group,late_night}'),
  ('demo-kem-trang-tien', 'Kem Tràng Tiền (mẫu)', 'dessert', 21.0249, 105.8546, 'Tràng Tiền, Hoàn Kiếm', 'Hà Nội', 'under_50k', false, 'late', null, '{family,photo}'),
  ('demo-spot-cau-long-bien', 'Cầu Long Biên lúc hoàng hôn (mẫu)', 'spot', 21.0433, 105.8597, 'Cầu Long Biên', 'Hà Nội', null, false, null, 'Đẹp nhất 16:45 đến 17:30 mùa đông. Đi bộ lên cầu từ phố Gầm Cầu.', '{sunset,view,photo,free_entry,night_lights}'),
  ('demo-spot-ho-tay', 'Bờ Hồ Tây ngắm hoàng hôn (mẫu)', 'spot', 21.0505, 105.8195, 'Đường Thanh Niên, Tây Hồ', 'Hà Nội', null, false, null, 'Hoàng hôn sau chùa Trấn Quốc. Gửi xe máy ven đường.', '{sunset,view,photo,free_entry}'),
  ('demo-cafe-specialty-quan-1', 'Cafe specialty Quận 1 (mẫu)', 'cafe', 10.7769, 106.7009, 'Quận 1', 'TP.HCM', '50k_150k', false, 'day', null, '{specialty,work,wifi}'),
  ('demo-spot-my-khe', 'Biển Mỹ Khê đón bình minh (mẫu)', 'spot', 16.0610, 108.2470, 'Võ Nguyên Giáp, Sơn Trà', 'Đà Nẵng', null, false, null, 'Mặt trời mọc khoảng 5:30 đến 6:00.', '{sunrise,free_entry,photo,outdoor}')
),
ins as (
  insert into public.places (slug, name, kind, status, location, address, city, price_band, is_verified, source, best_time_note, description, last_verified_at)
  select slug, name, kind::public.place_kind, 'published',
    extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography,
    address, city, price::public.price_band, verified, 'staff', best_time,
    'Quán mẫu để demo app, không phải dữ liệu thật.', now()
  from v
  on conflict (slug) do nothing
  returning id, slug
)
select count(*) from ins;

-- Label: đã xác nhận sẵn để thử bộ lọc.
insert into public.place_labels (place_id, label_id, confirmed, agree_weight, total_weight)
select p.id, l.id, true, 5, 5
from (values
  ('demo-cafe-specialty-ngo-huyen', '{specialty,work,quiet,wifi,outlets}'::text[]),
  ('demo-cafe-trung-hang-gai', '{egg_coffee,phin,cozy,photo}'),
  ('demo-rooftop-ho-guom', '{view,date,photo,aircon}'),
  ('demo-cafe-sach-pho-hue', '{quiet,work,wifi,outlets,aircon}'),
  ('demo-pho-bo-bat-dan', '{local_specialty,street_food,motorbike_parking}'),
  ('demo-bun-cha-hang-manh', '{local_specialty,street_food,group}'),
  ('demo-oc-dem-ta-hien', '{late_night,street_food,group}'),
  ('demo-bistro-nha-tho', '{date,cozy,card_payment,vegetarian}'),
  ('demo-bar-bia-thu-cong', '{craft_beer,music,group,late_night}'),
  ('demo-kem-trang-tien', '{family,photo}'),
  ('demo-spot-cau-long-bien', '{sunset,view,photo,free_entry,night_lights}'),
  ('demo-spot-ho-tay', '{sunset,view,photo,free_entry}'),
  ('demo-cafe-specialty-quan-1', '{specialty,work,wifi}'),
  ('demo-spot-my-khe', '{sunrise,free_entry,photo,outdoor}')
) as x(slug, keys)
join public.places p on p.slug = x.slug
join public.labels l on l.key = any (x.keys)
on conflict (place_id, label_id) do nothing;

-- Giờ mở cửa theo kiểu quán. Spot không có giờ.
insert into public.opening_hours (place_id, weekday, opens, closes)
select p.id, d, h.opens::time, h.closes::time
from public.places p
join (values
  ('day', '07:00', '22:00'), ('late', '08:00', '23:00'), ('lunch', '10:00', '20:00'),
  ('pho', '06:00', '10:30'), ('pho', '17:00', '21:00'), ('night', '17:00', '01:00'),
  ('dinner', '11:00', '22:00'), ('bar', '18:00', '02:00')
) as h(kind, opens, closes) on true
join (values
  ('demo-cafe-specialty-ngo-huyen', 'day'), ('demo-cafe-trung-hang-gai', 'day'), ('demo-rooftop-ho-guom', 'late'),
  ('demo-cafe-sach-pho-hue', 'day'), ('demo-pho-bo-bat-dan', 'pho'), ('demo-bun-cha-hang-manh', 'lunch'),
  ('demo-oc-dem-ta-hien', 'night'), ('demo-bistro-nha-tho', 'dinner'), ('demo-bar-bia-thu-cong', 'bar'),
  ('demo-kem-trang-tien', 'late'), ('demo-cafe-specialty-quan-1', 'day')
) as m(slug, kind) on m.slug = p.slug and m.kind = h.kind
cross join generate_series(0, 6) d
on conflict do nothing;
