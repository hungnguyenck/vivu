-- Vận hành: báo cáo, hàng chờ duyệt, nhật ký thao tác.

create type public.report_target as enum ('place', 'review', 'photo', 'user', 'message', 'claim', 'help_request');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles (id) on delete set null,
  target_type public.report_target not null,
  target_id uuid not null,
  -- Ví dụ: spam, sai_su_that, quan_da_dong, nguoi_nhan_khong_phai_chu_quan, nhan_tien_khong_khai.
  reason text not null,
  details text check (char_length(details) <= 2000),
  status public.report_status not null default 'open',
  handled_by uuid references public.profiles (id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);

create index reports_open_idx on public.reports (created_at) where status = 'open';

-- Mọi thao tác ghi lên dữ liệu quan trọng: ai sửa gì, lúc nào, trước và sau.
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text not null,
  row_id text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

create index audit_log_table_row_idx on public.audit_log (table_name, row_id);

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row jsonb := to_jsonb(coalesce(new, old));
begin
  insert into public.audit_log (actor_id, action, table_name, row_id, before, after)
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    coalesce(v_row ->> 'id', v_row ->> 'place_id'),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return null;
end;
$$;

create trigger audit_places after insert or update or delete on public.places
  for each row execute function public.write_audit_log();
create trigger audit_place_labels after insert or update or delete on public.place_labels
  for each row execute function public.write_audit_log();
create trigger audit_place_claims after update or delete on public.place_claims
  for each row execute function public.write_audit_log();
create trigger audit_labels after insert or update or delete on public.labels
  for each row execute function public.write_audit_log();
create trigger audit_photos after update or delete on public.photos
  for each row execute function public.write_audit_log();
create trigger audit_reviews after update or delete on public.reviews
  for each row execute function public.write_audit_log();
create trigger audit_reports after update on public.reports
  for each row execute function public.write_audit_log();

-- Hàng chờ duyệt cho CMS: quán mới, ảnh quán, nhận quán, báo cáo đang mở.
-- security_invoker: RLS của từng bảng vẫn áp dụng, chỉ admin thấy đủ.
create view public.moderation_queue
with (security_invoker = true)
as
  select 'place'::text as item_type, p.id as item_id, p.name as title, p.created_by as submitted_by, p.created_at
  from public.places p where p.status = 'pending' and p.deleted_at is null
  union all
  select 'photo', ph.id, ph.path, ph.uploader_id, ph.created_at
  from public.photos ph where ph.status = 'pending' and ph.kind = 'place' and ph.deleted_at is null
  union all
  select 'claim', c.id, c.method::text, c.user_id, c.created_at
  from public.place_claims c where c.status = 'pending'
  union all
  select 'report', r.id, r.target_type::text || ': ' || r.reason, r.reporter_id, r.created_at
  from public.reports r where r.status = 'open';

-- RLS -----------------------------------------------------------------------

alter table public.reports enable row level security;
alter table public.audit_log enable row level security;

create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open');
create policy reports_select on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());
create policy reports_admin on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Nhật ký chỉ admin đọc, không ai sửa hay xoá qua API.
create policy audit_log_select on public.audit_log for select to authenticated using (public.is_admin());
