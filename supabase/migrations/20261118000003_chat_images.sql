alter table public.chat_messages add column if not exists image_url text;

alter table public.chat_messages drop constraint if exists chat_messages_message_check;
alter table public.chat_messages
  add constraint chat_messages_message_check
  check (
    (message is not null and char_length(message) between 1 and 2000)
    or image_url is not null
  );

drop function if exists public.send_message(uuid, text);

create or replace function public.send_message(
  p_need_id uuid,
  p_body text,
  p_image_url text default null
)
returns public.chat_messages
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
  v_offer_id uuid;
  v_supplier_id uuid;
  v_receiver_id uuid;
  v_message public.chat_messages%rowtype;
begin
  if auth.uid() is null then
    raise exception 'No autenticado' using errcode = '28000';
  end if;

  if p_image_url is null and (p_body is null or char_length(trim(p_body)) = 0) then
    raise exception 'El mensaje no puede estar vacio' using errcode = '22023';
  end if;

  select n.user_id, o.id, o.supplier_id
  into v_owner_id, v_offer_id, v_supplier_id
  from public.needs n
  join public.offers o on o.need_id = n.id
  where n.id = p_need_id
    and o.status = 'accepted'
  limit 1;

  if not found then
    raise exception 'No hay una oferta aceptada para esta necesidad' using errcode = 'P0002';
  end if;

  if auth.uid() = v_owner_id then
    v_receiver_id := v_supplier_id;
  elsif auth.uid() = v_supplier_id then
    v_receiver_id := v_owner_id;
  else
    raise exception 'No participas en esta conversacion' using errcode = '42501';
  end if;

  insert into public.chat_messages (need_id, offer_id, sender_id, receiver_id, message, image_url)
  values (
    p_need_id,
    v_offer_id,
    auth.uid(),
    v_receiver_id,
    nullif(trim(coalesce(p_body, '')), ''),
    p_image_url
  )
  returning * into v_message;

  return v_message;
end;
$$;

revoke execute on function public.send_message(uuid, text, text) from public, anon;
grant execute on function public.send_message(uuid, text, text) to authenticated, service_role;

create or replace function public.notify_chat_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender_name text;
  v_body text;
begin
  select coalesce(nullif(p.full_name, ''), 'Un vecino')
  into v_sender_name
  from public.profiles p
  where p.id = new.sender_id;

  v_body := left(coalesce(new.message, 'Te envió una foto'), 100);
  if char_length(coalesce(new.message, '')) > 100 then
    v_body := v_body || '…';
  end if;

  perform public.notify_user(
    new.receiver_id,
    v_sender_name || ' te escribió',
    v_body,
    jsonb_build_object('type', 'chat', 'needId', new.need_id)
  );

  return new;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('chat-images', 'chat-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists storage_media_public_read on storage.objects;
create policy storage_media_public_read
on storage.objects for select
to anon, authenticated
using (bucket_id in ('avatars', 'need-images', 'offer-images', 'chat-images'));

drop policy if exists storage_media_insert_own on storage.objects;
create policy storage_media_insert_own
on storage.objects for insert
to authenticated
with check (
  bucket_id in ('avatars', 'need-images', 'offer-images', 'chat-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists storage_media_update_own on storage.objects;
create policy storage_media_update_own
on storage.objects for update
to authenticated
using (
  bucket_id in ('avatars', 'need-images', 'offer-images', 'chat-images')
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id in ('avatars', 'need-images', 'offer-images', 'chat-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists storage_media_delete_own on storage.objects;
create policy storage_media_delete_own
on storage.objects for delete
to authenticated
using (
  bucket_id in ('avatars', 'need-images', 'offer-images', 'chat-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);
