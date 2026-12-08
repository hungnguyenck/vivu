# Vivu

App và web tìm quán cafe, nhà hàng, spot ở Việt Nam theo label, bạn bè và bản đồ.

## Cấu trúc

```
apps/mobile      App Expo (iOS, Android, web) — expo-router, MapLibre, Supabase
apps/cms         Trang quản trị (Vite + React) — duyệt quán, ảnh, nhận quán, báo cáo, nhập quán, label
packages/shared  Kiểu dữ liệu và hàm dùng chung (bỏ dấu, slug, định dạng khoảng cách)
supabase/        Migration Postgres, seed label, test SQL
```

## Chạy nhanh

Cần Node 22 (`nvm use`).

```bash
npm install
npm run web        # app trên trình duyệt, http://localhost:8081
npm run mobile     # app trên máy thật hoặc giả lập (cần dev build, xem dưới)
npm run cms        # trang quản trị, http://localhost:5173
```

Chưa có file `.env` thì app chạy **chế độ demo** với 3 quán mẫu quanh Hồ Gươm, có dải báo “Chế độ demo” ở đầu màn hình. CMS cần Supabase thật mới dùng được.

### Bản đồ trên điện thoại

App dùng `@maplibre/maplibre-react-native`, là thư viện native, nên **không chạy trong Expo Go**. Cần dev build:

```bash
cd apps/mobile
npx expo prebuild
npx expo run:ios       # hoặc run:android
```

Hoặc dùng EAS Build: `npx eas build --profile development`.

## Nối Supabase

1. Tạo project Supabase (region Singapore cho gần Việt Nam).
2. Áp migration và seed:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push --include-seed
   ```
3. Copy `apps/mobile/.env.example` thành `apps/mobile/.env`, và `apps/cms/.env.example` thành `apps/cms/.env`. Điền URL và anon key (Project Settings → API). **Không** dùng service_role key ở app hay CMS.
4. Bật đăng nhập email (Authentication → Providers → Email). Thêm `vivu://` và URL CMS vào Redirect URLs.
5. Cấp quyền admin cho tài khoản quản trị (SQL Editor):
   ```sql
   update public.profiles set role = 'admin' where id = (select id from auth.users where email = '<email-admin>');
   ```

## Tài khoản cần tạo

| Dịch vụ | Dùng cho | Biến môi trường |
| --- | --- | --- |
| Supabase | DB, đăng nhập, ảnh, chat realtime | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `VITE_SUPABASE_*` |
| MapTiler (hoặc Goong) | Kiểu bản đồ | `EXPO_PUBLIC_MAP_STYLE_URL` |
| Expo / EAS | Build app iOS, Android | — |
| Apple Developer, Google Play Console | Phát hành app | — |

## Cơ sở dữ liệu

Migration trong `supabase/migrations`, chạy theo thứ tự tên file:

| File | Nội dung |
| --- | --- |
| `…0100_extensions_and_helpers` | PostGIS, pg_trgm, unaccent; `vn_unaccent()` bỏ dấu cả chữ đ |
| `…0200_accounts` | Hồ sơ, vai trò, bạn bè, chặn, push token |
| `…0300_places_and_labels` | Quán, giờ mở cửa, label và phiếu có trọng số, nhận quán, nhập quán, list |
| `…0400_contributions` | Ảnh, review, check-in, hoá đơn |
| `…0500_gamify` | Sổ XP chỉ ghi thêm, cấp độ, huy hiệu, danh hiệu, uy tín, quest |
| `…0600_chat` | Chat 1-1, nhóm, với quán, nhờ tư vấn; chỉ bạn bè mới nhắn được |
| `…0700_moderation_and_audit` | Báo cáo, nhật ký thao tác, hàng chờ duyệt |
| `…0800_public_api` | RPC `nearby_places`, `search_places`, `get_place`, `check_in` và phân quyền gọi hàm |
| `…0900_storage` | Bucket ảnh và quyền theo thư mục |

Nguyên tắc bảo mật:

- Mọi bảng bật RLS. Khách chưa đăng nhập không đọc thẳng bảng nào, chỉ gọi được RPC công khai.
- Người dùng không tự sửa role, XP, tích xanh, trạng thái duyệt (trigger chặn cả khi policy cho update).
- Admin không đọc được tin nhắn riêng.
- Check-in phải trong 150 m, mỗi quán một lần một ngày; không lưu toạ độ người dùng.
- Giấy tờ nhận quán chỉ admin xem và bị gỡ ngay khi duyệt xong.

### Test migration

```bash
npm run db:test
```

Script dựng một cụm Postgres tạm, giả lập phần nền của Supabase (`supabase/tests/supabase-stubs.sql`), chạy toàn bộ migration, seed hai lần, rồi chạy các file `supabase/tests/*.test.sql` (RLS, RPC, check-in, chat, label, nhận quán). Cần Postgres 15+ và PostGIS cài sẵn (`apt install postgresql-16-postgis-3`). CI chạy cùng script với container `postgis/postgis`.

## Lệnh khác

```bash
npm run typecheck   # cả 3 workspace
npm test            # test TypeScript (shared, cms)
npm run build:cms   # build CMS ra apps/cms/dist
npm run build:web   # build web app ra apps/mobile/dist
```

## Cần xác nhận

- Bundle id iOS và package Android đang tạm là `vn.vivu.app` (trong `apps/mobile/app.json`). Đổi trước lần build đầu, sau đó không đổi được trên store.
- Tên miền web và CMS.
