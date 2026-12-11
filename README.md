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
npm run mobile     # app trên điện thoại qua Expo Go (bản đồ cần dev build, xem dưới)
npm run cms        # trang quản trị, http://localhost:5173
```

Chưa có file `.env` thì app chạy **chế độ xem giao diện** với 3 quán mẫu có sẵn trong mã, có dải báo ở đầu màn hình. Muốn thử với Supabase thật, xem mục “Chạy demo”.

## Chạy demo (không cần cài gì trên máy)

GitHub Actions tự chạy migration lên Supabase và đưa web app, CMS lên Cloudflare Pages mỗi lần merge vào `main` (file `.github/workflows/deploy.yml`). Chỉ cần điền khoá một lần.

### 1. Lấy khoá

| Lấy ở đâu | Tên | Ghi chú |
| --- | --- | --- |
| Supabase → Project Settings → General | Project ID (ví dụ `abcd…xyz`) | Là `SUPABASE_PROJECT_REF` |
| Supabase → Project Settings → API | Project URL, khoá `anon` `public` | Khoá công khai, nằm sẵn trong app |
| Supabase → Account (avatar) → Access Tokens → Generate | Access token | **Bí mật**, chỉ dán vào GitHub Secrets |
| MapTiler → API keys | Key | Ghép thành `https://api.maptiler.com/maps/streets-v2/style.json?key=<KEY>`. Nên giới hạn key theo tên miền `*.pages.dev` |
| Cloudflare → bảng điều khiển, cột phải | Account ID | |
| Cloudflare → My Profile → API Tokens → Create Token → mẫu “Edit Cloudflare Workers” | API token | **Bí mật**. Cần quyền Account › Cloudflare Pages › Edit |

### 2. Dán vào GitHub

Repo → Settings → Secrets and variables → Actions → tab **Secrets** → New repository secret, thêm 2 secret:

- `SUPABASE_ACCESS_TOKEN`
- `CLOUDFLARE_API_TOKEN`

Các giá trị công khai (Project ID, URL, khoá publishable, key MapTiler, Cloudflare Account ID) đã nằm sẵn trong `.github/workflows/deploy.yml`. Muốn đổi thì đặt Variable cùng tên ở tab **Variables**.

Rồi merge PR, hoặc vào tab Actions → Deploy → Run workflow. Khoảng 5 phút sau, trang tóm tắt của lần chạy ghi địa chỉ web app và CMS (mặc định `vivu-app.pages.dev`, `vivu-cms.pages.dev`).

### 3. Đăng nhập email trong Supabase

Workflow Deploy tự cài: Site URL là web app, Redirect URLs gồm CMS và app, email đăng nhập có mã 6 số (app trên điện thoại đăng nhập bằng mã). Email mặc định của Supabase chỉ gửi vài thư mỗi giờ, đủ để thử. Khi mở cho người khác dùng thì nối SMTP riêng (Resend, Brevo...).

### 4. Thử

- Mở địa chỉ web app trên máy tính hoặc điện thoại. Có sẵn list **cafe Hà Nội thật** (xem mục “List quán Hà Nội”) và 10 quán ăn, spot **mẫu** từ `supabase/seed-demo.sql`. Ở xa Hà Nội thì bấm “Xem thử quanh Hồ Gươm”.
- Đăng nhập bằng email trong app, rồi cấp quyền admin cho chính mình (Supabase → SQL Editor):
  ```sql
  update public.profiles set role = 'admin'
  where id = (select id from auth.users where email = '<email-của-bạn>');
  ```
- Mở CMS, đăng nhập cùng email đó.

Khi có dữ liệu quán ăn và spot thật, xoá dữ liệu mẫu bằng `delete from public.places where slug like 'demo-%';` và bỏ `./seed-demo.sql` trong `supabase/config.toml`.

### Thử trên điện thoại bằng trình duyệt (dễ nhất)

Mở địa chỉ web app trên Safari (iPhone) hoặc Chrome (Android), cho phép dùng vị trí. Muốn mở như app: Safari → nút Chia sẻ → **Thêm vào MH chính**; Chrome → menu ⋮ → **Thêm vào màn hình chính**.

### Chạy trên điện thoại bằng Expo Go

Cần Node 22 trên máy tính và app Expo Go trên điện thoại (cùng mạng wifi).

```bash
git clone https://github.com/hungnguyenck/vivu && cd vivu
npm install
cp apps/mobile/.env.example apps/mobile/.env   # điền URL, anon key, MAP_STYLE_URL
npm run mobile                                  # quét mã QR bằng Expo Go (Android) hoặc Camera (iPhone)
```

Expo Go không có mã native của MapLibre nên chỗ bản đồ hiện khung báo; phần còn lại dùng bình thường. Muốn có bản đồ trên điện thoại thì cần dev build (cần tài khoản Apple Developer cho iPhone):

```bash
cd apps/mobile
npx expo run:android          # hoặc: npx eas build --profile development
```

### Tự chạy migration từ máy (không bắt buộc)

```bash
npx supabase@3.5.0 login
npx supabase@3.5.0 db push --remote=<project-ref> --include-seed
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

### List quán Hà Nội

List 400 cafe tổng hợp nằm ở `supabase/data/hanoi-cafes.csv` (tên, phân loại, làm việc, ngoài trời, quán ẩn, quận cũ, địa chỉ, món). Không lấy điểm, số review, trích review hay link Google Maps.

1. Sửa hoặc thêm dòng trong `hanoi-cafes.csv` rồi push. Workflow **Tìm toạ độ quán** tự tìm toạ độ trên OpenStreetMap cho dòng mới hoặc dòng đổi địa chỉ, ghi vào `hanoi-cafes-geo.csv`, sinh lại `supabase/seed-hanoi-cafes.sql` và commit vào nhánh đó.
2. Merge vào `main` thì workflow Deploy nạp lên Supabase. Chạy lại không tạo bản trùng; nhãn đã có phiếu người dùng giữ nguyên.

Cột `precision` trong `hanoi-cafes-geo.csv` cho biết toạ độ chuẩn tới đâu: `poi` (khớp tên quán trên bản đồ), `house` (khớp số nhà), `street` (giữa phố, có thể lệch vài trăm mét), `none` (chưa tìm được, chưa đưa vào app). Sửa tay thì điền `lat`, `lng`, đặt `precision` là `manual`, rồi chạy `node scripts/cafes/build-seed.mjs`.

Các cột của list thành nhãn như sau:

| Cột trong list | Nhãn trong app |
| --- | --- |
| Kiểu menu Specialty | Specialty |
| Kiểu menu Truyền thống | Cà phê phin |
| Món có “trứng”, “muối” | Cà phê trứng, Cà phê muối |
| Làm việc: Có / Có dấu hiệu | Ngồi làm việc: hiện ngay / chờ người dùng xác nhận |
| Outdoor: Có / Có dấu hiệu, Hạn chế | Ngoài trời: hiện ngay / chờ người dùng xác nhận |
| Hidden: Có, Kín lối | Trong ngõ, khó thấy |

### Ảnh minh hoạ

Quán chưa có ảnh thật thì app hiện ảnh minh hoạ vẽ sẵn (`apps/mobile/assets/covers`), chọn theo loại quán và nhãn: phin, cà phê trứng, specialty, trong ngõ, ngoài trời... Có ảnh thật (`cover_photo_path`) thì ảnh thật thay vào. Vẽ lại hoặc thêm cảnh trong `scripts/covers/scenes.mjs`, rồi chạy `node scripts/covers/render.mjs`.

### Giao diện theo mockup v10

App làm theo `mockup/vivu-mockup-v10.html` (32 màn, mã M00 đến M26) và kế hoạch MVP cập nhật. Thanh dưới: Khám phá · Bản đồ · ＋ Lưu · Kèo · Tôi; tin nhắn mở từ biểu tượng góc trên trang chủ.

| Phần | Dữ liệu |
| --- | --- |
| Quán, label, bản đồ, tìm kiếm, trang quán, bộ lọc | Thật, từ Supabase (`nearby_places`, `search_places`, `get_place`) |
| Nhu cầu "Hôm nay bạn cần gì" | Thật, dựa vào label gần nghĩa (`apps/mobile/src/lib/needs.ts`), ví dụ Yên tĩnh dựa cả vào "Trong ngõ" vì label cộng đồng còn ít |
| Lưu quán, list, kèo vừa tạo, đã xác minh | Lưu trong máy (AsyncStorage), chưa có bảng trên server |
| Dán link | Link Google Maps có tên quán thì tìm thật. Link TikTok, Threads, IG, Facebook cần Edge Function đọc link (chưa làm), bản demo gợi ý một quán thật và ghi rõ là gợi ý |
| Điểm, lượt chấm, review, playlist, kèo mẫu, người ghép, tin nhắn, Blend, hồ sơ người khác | Mẫu (`apps/mobile/src/lib/sample.ts`), để thử giao diện |

Bảng cần thêm để thay phần mẫu: `meetups`, `meetup_members`, `meetup_place_votes`, `match_intents`, `match_swipes`, `matches`, `place_rooms`, `place_room_messages`, `reservations`, `ratings`, `identity_verifications`, `live_locations`, `follows`, `pending_messages`, `blends`, `blend_members` (xem mục 6 trong kế hoạch MVP).

### Test migration

```bash
npm run db:test
```

Script dựng một cụm Postgres tạm, giả lập phần nền của Supabase (`supabase/tests/supabase-stubs.sql`), chạy toàn bộ migration, seed hai lần, rồi chạy các file `supabase/tests/*.test.sql` (RLS, RPC, check-in, chat, label, nhận quán). Sau đó nạp dữ liệu mẫu và list quán Hà Nội, chạy `*.demo.sql`. Cần Postgres 15+ và PostGIS cài sẵn (`apt install postgresql-16-postgis-3`). CI chạy cùng script với container `postgis/postgis`.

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
