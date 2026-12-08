-- Vivu: tiện ích nền cho mọi migration sau.
-- PostGIS để tìm quán theo bán kính, pg_trgm + unaccent để tìm chữ có hoặc không dấu.

create extension if not exists postgis with schema extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- unaccent() không immutable nên không dùng được trong cột sinh và index.
-- Bọc lại, cố định từ điển, và đổi đ thành d (unaccent không đổi chữ đ).
create or replace function public.vn_unaccent(input text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(
    replace(replace(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(input, '')), 'đ', 'd'), 'Đ', 'D')
  );
$$;

-- Cập nhật updated_at mỗi lần sửa dòng.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Ngày theo giờ Việt Nam, dùng cho giới hạn "mỗi ngày".
create or replace function public.vn_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Ho_Chi_Minh')::date;
$$;
