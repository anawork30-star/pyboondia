-- SALVUS: el servicio de la cita se guarda en la agenda (para colorear cada línea de negocio).
-- Solo aditivo y re-ejecutable. Requiere haber corrido 0009.

alter table public.pet_care_slots add column if not exists service text check (service is null or char_length(service) <= 60);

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
  insert into public.pet_care_slots (starts_at, ends_at, note, address, barrio, service)
  values (r.starts_at, r.ends_at, left(concat_ws(' · ', r.name, r.pet), 300), r.address, r.barrio, r.service)
  returning id into v_slot;
  update public.pet_care_requests set status = 'confirmada', slot_id = v_slot where id = p_id;
  return v_slot;
end;
$$;
