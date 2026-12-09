-- Đóng góp: ảnh, review, vote review, check-in, số tiền chi (danh hiệu Người chơi đại gia).

create type public.photo_kind as enum ('place', 'checkin', 'chat', 'avatar');

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  place_id uuid references public.places (id) on delete cascade,
  uploader_id uuid not null references public.profiles (id) on delete cascade,
  bucket text not null,
  path text not null,
  kind public.photo_kind not null,
  -- Ảnh quán qua hàng chờ duyệt. Ảnh check-in và chat không cần duyệt.
  status public.review_status not null default 'pending',
  width integer,
  height integer,
  -- Người tải xác nhận ảnh là của mình và cấp quyền hiển thị cho Vivu.
  rights_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (bucket, path),
  check (kind <> 'place' or (place_id is not null and rights_confirmed))
);

create index photos_place_idx on public.photos (place_id) where status = 'approved' and deleted_at is null;
create index photos_pending_idx on public.photos (created_at) where status = 'pending';

create type public.review_sentiment as enum ('loved', 'liked', 'meh');
create type public.content_status as enum ('published', 'hidden');

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  -- Một câu cảm nhận nhanh; nội dung viết là tuỳ chọn (đóng góp trong vài giây).
  sentiment public.review_sentiment not null,
  body text check (char_length(body) <= 4000),
  -- Nhãn "hợp tác" bắt buộc khai khi nhận tiền hoặc quà từ quán.
  is_sponsored boolean not null default false,
  status public.content_status not null default 'published',
  helpful_count integer not null default 0,
  unhelpful_count integer not null default 0,
  owner_reply text,
  owner_replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index reviews_place_idx on public.reviews (place_id, created_at desc) where status = 'published' and deleted_at is null;
create index reviews_author_idx on public.reviews (author_id);

create trigger reviews_updated_at before update on public.reviews
  for each row execute function public.set_updated_at();

-- Tối đa 10 review mới mỗi ngày mỗi người.
create or replace function public.limit_reviews()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.reviews
    where author_id = new.author_id
      and created_at >= (public.vn_today()::timestamp at time zone 'Asia/Ho_Chi_Minh')
  ) >= 10 then
    raise exception 'review_daily_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger reviews_limit before insert on public.reviews
  for each row execute function public.limit_reviews();

-- Tác giả sửa nội dung; chủ quán chỉ được trả lời, không xoá hay sửa review.
create or replace function public.protect_review_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_reply text := new.owner_reply;
begin
  -- Hàm nội bộ (đếm phiếu hữu ích) chạy dưới quyền chủ hàm nên được qua.
  if current_user not in ('anon', 'authenticated') or public.is_admin() then
    return new;
  end if;
  if auth.uid() = old.author_id then
    new.place_id := old.place_id;
    new.author_id := old.author_id;
    new.status := old.status;
    new.helpful_count := old.helpful_count;
    new.unhelpful_count := old.unhelpful_count;
    new.owner_reply := old.owner_reply;
    new.owner_replied_at := old.owner_replied_at;
  else
    -- Chủ quán: chỉ được sửa owner_reply.
    new := old;
    new.owner_reply := v_reply;
    new.owner_replied_at := now();
  end if;
  return new;
end;
$$;

create trigger reviews_protect before update on public.reviews
  for each row execute function public.protect_review_columns();

create table public.review_votes (
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  helpful boolean not null,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

create or replace function public.recount_review_votes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_review uuid := coalesce(new.review_id, old.review_id);
begin
  update public.reviews r
  set helpful_count = (select count(*) from public.review_votes v where v.review_id = v_review and v.helpful),
      unhelpful_count = (select count(*) from public.review_votes v where v.review_id = v_review and not v.helpful)
  where r.id = v_review;
  return null;
end;
$$;

create trigger review_votes_recount after insert or update or delete on public.review_votes
  for each row execute function public.recount_review_votes();

-- Check-in: chỉ lưu quán, thời điểm, khoảng cách. Không lưu toạ độ người dùng.
create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  checkin_day date not null default public.vn_today(),
  distance_m integer not null check (distance_m >= 0),
  photo_id uuid references public.photos (id) on delete set null,
  visibility public.visibility not null default 'friends',
  -- Ẩn vị trí trên ảnh bạn bè.
  hide_place boolean not null default false,
  created_at timestamptz not null default now(),
  -- Mỗi quán tính 1 lần mỗi ngày.
  unique (user_id, place_id, checkin_day)
);

create index check_ins_user_idx on public.check_ins (user_id, created_at desc);

create type public.spend_source as enum ('bill', 'menu_estimate');
create type public.spend_status as enum ('counted', 'pending_review', 'rejected');

-- Số tiền chi tại quán. Ảnh bill xoá ngay sau khi AI đọc; chỉ lưu con số.
create table public.spend_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  check_in_id uuid references public.check_ins (id) on delete set null,
  amount_vnd bigint not null check (amount_vnd > 0),
  source public.spend_source not null,
  status public.spend_status not null default 'counted',
  -- Băm ảnh hoặc số hoá đơn để mỗi bill chỉ tính một lần.
  bill_fingerprint text unique,
  created_at timestamptz not null default now()
);

create index spend_records_user_idx on public.spend_records (user_id);

-- RLS -----------------------------------------------------------------------

alter table public.photos enable row level security;
alter table public.reviews enable row level security;
alter table public.review_votes enable row level security;
alter table public.check_ins enable row level security;
alter table public.spend_records enable row level security;

create policy photos_select on public.photos for select to authenticated
  using (
    (kind = 'place' and status = 'approved' and deleted_at is null)
    or uploader_id = auth.uid()
    or public.is_admin()
  );
create policy photos_insert on public.photos for insert to authenticated
  with check (uploader_id = auth.uid() and (kind <> 'place' or status = 'pending'));
create policy photos_admin on public.photos for update to authenticated
  using (public.is_admin() or uploader_id = auth.uid())
  with check (public.is_admin() or (uploader_id = auth.uid() and status = 'pending'));

create policy reviews_select on public.reviews for select to authenticated
  using ((status = 'published' and deleted_at is null) or author_id = auth.uid() or public.is_admin());
create policy reviews_insert on public.reviews for insert to authenticated
  with check (author_id = auth.uid() and status = 'published' and owner_reply is null);
create policy reviews_update on public.reviews for update to authenticated
  using (
    author_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.places p where p.id = place_id and p.owner_id = auth.uid() and p.is_verified)
  );

create policy review_votes_select on public.review_votes for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy review_votes_write on public.review_votes for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    -- Không tự vote review của mình.
    and not exists (select 1 from public.reviews r where r.id = review_id and r.author_id = auth.uid())
  );

-- Check-in thấy được: chính mình, bạn bè nếu để chế độ bạn bè.
create policy check_ins_select on public.check_ins for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or (visibility = 'friends' and public.are_friends(auth.uid(), user_id))
  );
-- Thêm check-in chỉ qua hàm check_in() để máy chủ kiểm tra khoảng cách.
create policy check_ins_update_own on public.check_ins for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy check_ins_delete_own on public.check_ins for delete to authenticated
  using (user_id = auth.uid());

-- Số tiền chi chỉ chủ tài khoản và admin thấy. Ghi bởi Edge Function (service role).
create policy spend_records_select on public.spend_records for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
