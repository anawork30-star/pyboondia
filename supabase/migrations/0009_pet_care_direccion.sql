-- SALVUS: dirección y barrio de la cita (Medellín), y funciones actualizadas.
-- Solo aditivo y re-ejecutable. Requiere haber corrido 0008.

alter table public.pet_care_requests add column if not exists address text check (address is null or char_length(address) <= 200);
alter table public.pet_care_requests add column if not exists barrio text check (barrio is null or char_length(barrio) <= 60);
alter table public.pet_care_slots add column if not exists address text check (address is null or char_length(address) <= 200);
alter table public.pet_care_slots add column if not exists barrio text check (barrio is null or char_length(barrio) <= 60);

-- Solicitud pública: ahora pide dirección para citas.
drop function if exists public.submit_pet_care_request(text, text, text, text, text, timestamptz, timestamptz, text, boolean);

create or replace function public.submit_pet_care_request(
  p_kind text,
  p_name text,
  p_contact text,
  p_pet text,
  p_service text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_message text,
  p_consent boolean,
  p_address text default null,
  p_barrio text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contact text := lower(btrim(coalesce(p_contact, '')));
  v_id uuid;
begin
  if not coalesce(p_consent, false) then
    raise exception 'CONSENT_REQUIRED';
  end if;
  if p_kind not in ('cita', 'mensaje') then
    raise exception 'KIND_INVALID';
  end if;
  if (select count(*) from public.pet_care_requests
      where lower(contact) = v_contact and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'RATE_LIMITED';
  end if;

  if p_kind = 'cita' then
    if p_starts_at is null or p_ends_at is null or p_ends_at <= p_starts_at then
      raise exception 'SCHEDULE_INVALID';
    end if;
    if p_starts_at <= now() then
      raise exception 'SCHEDULE_IN_PAST';
    end if;
    if char_length(btrim(coalesce(p_address, ''))) < 5 then
      raise exception 'ADDRESS_REQUIRED';
    end if;
    if exists (select 1 from public.pet_care_slots s where s.starts_at < p_ends_at and s.ends_at > p_starts_at) then
      raise exception 'SLOT_BUSY';
    end if;
  end if;

  insert into public.pet_care_requests (kind, name, contact, pet, service, starts_at, ends_at, message, consent, address, barrio)
  values (
    p_kind,
    btrim(p_name),
    btrim(p_contact),
    nullif(btrim(coalesce(p_pet, '')), ''),
    nullif(btrim(coalesce(p_service, '')), ''),
    case when p_kind = 'cita' then p_starts_at end,
    case when p_kind = 'cita' then p_ends_at end,
    nullif(btrim(coalesce(p_message, '')), ''),
    true,
    case when p_kind = 'cita' then btrim(p_address) end,
    case when p_kind = 'cita' then nullif(btrim(coalesce(p_barrio, '')), '') end
  )
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.submit_pet_care_request(text, text, text, text, text, timestamptz, timestamptz, text, boolean, text, text) from public;
grant execute on function public.submit_pet_care_request(text, text, text, text, text, timestamptz, timestamptz, text, boolean, text, text) to anon, authenticated;

-- Confirmar cita: copia dirección y barrio al bloque de la agenda.
create or replace function public.pet_care_confirm_request(p_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.pet_care_requests;
  v_slot uuid;
begin
  if not public.is_pet_care_admin() then
    raise exception 'NOT_ADMIN';
  end if;
  select * into r from public.pet_care_requests where id = p_id for update;
  if not found or r.kind <> 'cita' then
    raise exception 'REQUEST_NOT_FOUND';
  end if;
  if r.status = 'confirmada' then
    return r.slot_id;
  end if;
  if exists (select 1 from public.pet_care_slots s where s.starts_at < r.ends_at and s.ends_at > r.starts_at) then
    raise exception 'SLOT_BUSY';
  end if;
  insert into public.pet_care_slots (starts_at, ends_at, note, address, barrio)
  values (r.starts_at, r.ends_at, left(concat_ws(' · ', r.name, r.pet, r.service), 300), r.address, r.barrio)
  returning id into v_slot;
  update public.pet_care_requests set status = 'confirmada', slot_id = v_slot where id = p_id;
  return v_slot;
end;
$$;
