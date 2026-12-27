create or replace function public.reserve_invitation_upload(p_bucket text, p_slug text, p_extension text, p_guest boolean default false)
returns text
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_path text; v_ip text := public.roza_client_ip();
begin
  if p_bucket is null or p_bucket not in ('photos','songs') or not public.roza_slug_ok(p_slug) or p_extension is null then raise exception 'bad_upload'; end if;
  if p_bucket = 'photos' and p_extension !~ '^(jpg|jpeg|png|webp)$' then raise exception 'bad_upload'; end if;
  if p_bucket = 'songs' and p_extension !~ '^(mp3|m4a|aac|wav|ogg|opus)$' and not (coalesce(p_guest, false) and p_extension = 'webm') then raise exception 'bad_upload'; end if;
  if coalesce(p_guest, false) and not exists (select 1 from public.invites where slug = p_slug and status = 'active') then raise exception 'denied'; end if;
  if v_ip is not null and (select count(*) from public.invitation_uploads where ip = v_ip and created_at > now() - interval '1 hour') >= 60 then raise exception 'rate'; end if;
  v_path := case when not coalesce(p_guest, false) then '' when p_bucket = 'songs' then 'voices/' else 'guests/' end
            || p_slug || '/' || gen_random_uuid()::text || '.' || p_extension;
  insert into public.invitation_uploads (path, bucket, user_id, ip) values (v_path, p_bucket, auth.uid(), v_ip);
  return v_path;
end $function$;