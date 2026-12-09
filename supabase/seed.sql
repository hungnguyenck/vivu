-- Dữ liệu gốc: nhóm label, label và huy hiệu. Chạy lại không sinh bản trùng.

insert into public.label_groups (key, name_vi, name_en, source, sort) values
  ('drink', 'Đồ uống', 'Drinks', 'staff', 10),
  ('food', 'Món ăn', 'Food', 'staff', 20),
  ('purpose', 'Phù hợp để', 'Good for', 'community', 30),
  ('vibe', 'Không gian', 'Vibe', 'community', 40),
  ('amenity', 'Tiện ích', 'Amenities', 'community', 50),
  ('spot', 'Spot', 'Spot', 'community', 60)
on conflict (key) do update set name_vi = excluded.name_vi, name_en = excluded.name_en, source = excluded.source, sort = excluded.sort;

insert into public.labels (group_key, key, name_vi, name_en, definition_vi, applies_to, sort) values
  ('drink', 'specialty', 'Specialty', 'Specialty coffee', 'Rõ nguồn hạt, rang trong 4 tuần, có pha thủ công.', '{cafe}', 10),
  ('drink', 'phin', 'Cà phê phin', 'Vietnamese phin coffee', 'Pha phin tại quán, không dùng cà phê pha sẵn.', '{cafe}', 20),
  ('drink', 'egg_coffee', 'Cà phê trứng', 'Egg coffee', null, '{cafe}', 30),
  ('drink', 'salt_coffee', 'Cà phê muối', 'Salted coffee', null, '{cafe}', 40),
  ('drink', 'tea', 'Trà ngon', 'Good tea', 'Có trà lá pha tại quán, không chỉ trà túi lọc.', '{cafe,dessert}', 50),
  ('drink', 'craft_beer', 'Bia thủ công', 'Craft beer', null, '{bar,restaurant}', 60),
  ('food', 'local_specialty', 'Đặc sản địa phương', 'Local specialty', null, '{restaurant,eatery}', 10),
  ('food', 'vegetarian', 'Có món chay', 'Vegetarian options', 'Có ít nhất 3 món chay trong thực đơn.', '{restaurant,eatery,cafe}', 20),
  ('food', 'late_night', 'Ăn đêm', 'Late night', 'Mở sau 23 giờ.', '{restaurant,eatery,bar,dessert}', 30),
  ('food', 'street_food', 'Vỉa hè', 'Street food', null, '{eatery}', 40),
  ('purpose', 'work', 'Ngồi làm việc', 'Work friendly', 'Bàn đủ cao, ngồi lâu không bị nhắc.', '{cafe}', 10),
  ('purpose', 'date', 'Hẹn hò', 'Date night', null, null, 20),
  ('purpose', 'group', 'Đi nhóm đông', 'Groups', null, null, 30),
  ('purpose', 'family', 'Đi cùng trẻ nhỏ', 'Kid friendly', null, null, 40),
  ('purpose', 'photo', 'Chụp ảnh đẹp', 'Photogenic', null, null, 50),
  ('vibe', 'quiet', 'Yên tĩnh', 'Quiet', null, '{cafe,restaurant,dessert}', 10),
  ('vibe', 'view', 'Có view', 'Great view', null, null, 20),
  ('vibe', 'outdoor', 'Ngoài trời', 'Outdoor seating', null, null, 30),
  ('vibe', 'cozy', 'Ấm cúng', 'Cozy', null, '{cafe,restaurant,bar,dessert}', 40),
  ('vibe', 'music', 'Nhạc sống', 'Live music', null, '{cafe,bar,restaurant}', 50),
  ('vibe', 'in_alley', 'Trong ngõ, khó thấy', 'Tucked away', 'Lối vào trong ngõ, trong tập thể hoặc trên tầng, phải để ý mới thấy.', '{cafe,restaurant,eatery,bar,dessert}', 60),
  ('amenity', 'wifi', 'Wifi mạnh', 'Fast wifi', null, '{cafe,restaurant,dessert}', 10),
  ('amenity', 'outlets', 'Nhiều ổ cắm', 'Power outlets', null, '{cafe}', 20),
  ('amenity', 'aircon', 'Máy lạnh', 'Air conditioning', null, '{cafe,restaurant,eatery,dessert,bar}', 30),
  ('amenity', 'motorbike_parking', 'Gửi xe máy', 'Motorbike parking', null, null, 40),
  ('amenity', 'car_parking', 'Đỗ ô tô', 'Car parking', null, null, 50),
  ('amenity', 'pet_friendly', 'Cho mang thú cưng', 'Pet friendly', null, null, 60),
  ('amenity', 'card_payment', 'Trả thẻ, chuyển khoản', 'Card or transfer', null, null, 70),
  ('spot', 'sunset', 'Ngắm hoàng hôn', 'Sunset', null, '{spot,attraction}', 10),
  ('spot', 'sunrise', 'Ngắm bình minh', 'Sunrise', null, '{spot,attraction}', 20),
  ('spot', 'night_lights', 'Có đèn buổi tối', 'Lit at night', null, '{spot}', 30),
  ('spot', 'free_entry', 'Miễn phí', 'Free entry', null, '{spot,attraction}', 40),
  ('spot', 'camping', 'Cắm trại được', 'Camping', null, '{spot}', 50)
on conflict (key) do update set
  group_key = excluded.group_key, name_vi = excluded.name_vi, name_en = excluded.name_en,
  definition_vi = excluded.definition_vi, applies_to = excluded.applies_to, sort = excluded.sort;

insert into public.badges (key, name_vi, name_en, description_vi, description_en, icon) values
  ('first_checkin', 'Lần đầu ghé', 'First check-in', 'Check-in quán đầu tiên.', 'Your first check-in.', 'footsteps'),
  ('explorer_10', 'Nhà thám hiểm', 'Explorer', 'Check-in 10 quán khác nhau.', 'Check in at 10 different places.', 'compass'),
  ('label_helper', 'Người gắn nhãn', 'Label helper', '20 phiếu label được cộng đồng xác nhận.', '20 label votes confirmed by the community.', 'pricetags'),
  ('first_place', 'Người mở đường', 'Pathfinder', 'Thêm quán mới đầu tiên được duyệt.', 'Your first approved new place.', 'flag'),
  ('night_owl', 'Cú đêm', 'Night owl', 'Check-in 5 lần sau 22 giờ.', 'Five check-ins after 10 pm.', 'moon'),
  ('sunset_chaser', 'Săn hoàng hôn', 'Sunset chaser', 'Check-in 3 spot ngắm hoàng hôn.', 'Check in at 3 sunset spots.', 'sunny')
on conflict (key) do nothing;
