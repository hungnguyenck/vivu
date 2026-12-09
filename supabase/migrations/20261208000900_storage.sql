-- Bucket ảnh và quyền trên storage.objects.
-- Quy ước đường dẫn: <bucket>/<thư mục đầu>/<tên file>.
--   place-photos, checkin-photos, avatars, claim-docs: thư mục đầu là id người tải.
--   chat-photos: thư mục đầu là id cuộc trò chuyện.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('place-photos', 'place-photos', true, 8 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('avatars', 'avatars', true, 2 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp']),
  ('checkin-photos', 'checkin-photos', false, 8 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('chat-photos', 'chat-photos', false, 8 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('claim-docs', 'claim-docs', false, 10 * 1024 * 1024, array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do nothing;

-- Đổi tên thư mục thành uuid, trả null nếu không hợp lệ để policy không văng lỗi.
create or replace function public.try_uuid(p text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  return p::uuid;
exception when invalid_text_representation then
  return null;
end;
$$;

grant execute on function public.try_uuid(text) to authenticated;

-- Ảnh công khai: ai cũng xem qua URL public, chỉ chủ thư mục được tải lên và xoá.
create policy "public buckets: upload own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('place-photos', 'avatars', 'checkin-photos', 'claim-docs')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "own files: delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('place-photos', 'avatars', 'checkin-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Ảnh check-in: chủ và bạn bè xem được.
create policy "checkin photos: owner or friends read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'checkin-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.are_friends((select auth.uid()), public.try_uuid((storage.foldername(name))[1]))
      or public.is_admin()
    )
  );

-- Giấy tờ nhận quán: chỉ người nộp và admin xem. Bị xoá sau khi duyệt (xem trigger place_claims).
create policy "claim docs: owner or admin read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'claim-docs'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_admin())
  );

create policy "claim docs: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'claim-docs' and public.is_admin());

-- Ảnh chat: thành viên cuộc trò chuyện mới đọc và gửi được.
create policy "chat photos: members read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'chat-photos'
    and public.is_conversation_member(public.try_uuid((storage.foldername(name))[1]))
  );

create policy "chat photos: members upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'chat-photos'
    and public.is_conversation_member(public.try_uuid((storage.foldername(name))[1]))
  );
