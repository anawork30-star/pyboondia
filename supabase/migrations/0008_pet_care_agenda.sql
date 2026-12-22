-- AIDU PET CARE: agenda de Sara y solicitudes de citas/mensajes desde la subpágina /pet-care/.
-- Solo aditivo y re-ejecutable. No toca las tablas del portal ni del formulario de contacto.
--
-- Seguridad:
--   * pet_care_slots (horarios ocupados) y pet_care_requests (solicitudes) tienen RLS y NINGÚN
--     acceso directo para anon. Solo Sara (pet_care_admins) puede leerlas y cambiarlas.
--   * El público solo puede: ver HORARIOS OCUPADOS sin detalle (pet_care_busy) y enviar una
--     solicitud validada (submit_pet_care_request, con consentimiento y límite por contacto).
--   * Sara confirma una cita con pet_care_confirm_request, que crea el horario ocupado.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- Tablas

create table if not exists public.pet_care_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.pet_care_slots (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  note text check (note is null or char_length(note) <= 300), -- privado: nunca sale al público
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists pet_care_slots_starts_idx on public.pet_care_slots (starts_at);

create table if not exists public.pet_care_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('cita', 'mensaje')),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  contact text not null check (char_length(btrim(contact)) between 5 and 120),
  pet text check (pet is null or char_length(pet) <= 60),
  service text check (service is null or char_length(service) <= 60),
  starts_at timestamptz,
  ends_at timestamptz,
  message text check (message is null or char_length(message) <= 1000),
  consent boolean not null check (consent),
  consent_at timestamptz not null default now(),
  status text not null default 'pendiente' check (status in ('pendiente', 'confirmada', 'rechazada', 'leida')),
  slot_id uuid references public.pet_care_slots (id) on delete set null,
  created_at timestamptz not null default now(),
  check (kind <> 'cita' or (starts_at is not null and ends_at is not null and ends_at > starts_at))
);
create index if not exists pet_care_requests_status_idx on public.pet_care_requests (status, created_at desc);
create index if not exists pet_care_requests_contact_idx on public.pet_care_requests (lower(contact), created_at desc);

alter table public.pet_care_admins enable row level security;
alter table public.pet_care_slots enable row level security;
alter table public.pet_care_requests enable row level security;

-- Supabase concede privilegios por defecto en tablas nuevas: se retiran todos.
revoke all on public.pet_care_admins, public.pet_care_slots, public.pet_care_requests from anon, authenticated;
grant select on public.pet_care_admins to authenticated;
grant select, insert, update, delete on public.pet_care_slots to authenticated;
grant select, update, delete on public.pet_care_requests to authenticated;

-- ---------------------------------------------------------------- Administradora

create or replace function public.is_pet_care_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.pet_care_admins where user_id = auth.uid());
$$;
revoke all on function public.is_pet_care_admin() from public;
grant execute on function public.is_pet_care_admin() to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'pet_care_admins' and policyname = 'admin ve su registro') then
    create policy "admin ve su registro" on public.pet_care_admins for select to authenticated using (user_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'pet_care_slots' and policyname = 'admin gestiona la agenda') then
    create policy "admin gestiona la agenda" on public.pet_care_slots for all to authenticated
      using (public.is_pet_care_admin()) with check (public.is_pet_care_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'pet_care_requests' and policyname = 'admin gestiona solicitudes') then
    create policy "admin gestiona solicitudes" on public.pet_care_requests for all to authenticated
      using (public.is_pet_care_admin()) with check (public.is_pet_care_admin());
  end if;
end
$$;

-- ---------------------------------------------------------------- Público: disponibilidad sin detalle

create or replace function public.pet_care_busy(p_from timestamptz, p_to timestamptz)
returns table (starts_at timestamptz, ends_at timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_from is null or p_to is null or p_to <= p_from or p_to - p_from > interval '62 days' then
    raise exception 'RANGE_INVALID';
  end if;
  return query
    select s.starts_at, s.ends_at
    from public.pet_care_slots s
    where s.starts_at < p_to and s.ends_at > p_from
    order by s.starts_at;
end;
$$;
revoke all on function public.pet_care_busy(timestamptz, timestamptz) from public;
grant execute on function public.pet_care_busy(timestamptz, timestamptz) to anon, authenticated;

-- ---------------------------------------------------------------- Público: enviar solicitud

create or replace function public.submit_pet_care_request(
  p_kind text,
  p_name text,
  p_contact text,
  p_pet text,
  p_service text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_message text,
  p_consent boolean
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
    if exists (select 1 from public.pet_care_slots s where s.starts_at < p_ends_at and s.ends_at > p_starts_at) then
      raise exception 'SLOT_BUSY';
    end if;
  end if;

  insert into public.pet_care_requests (kind, name, contact, pet, service, starts_at, ends_at, message, consent)
  values (
    p_kind,
    btrim(p_name),
    btrim(p_contact),
    nullif(btrim(coalesce(p_pet, '')), ''),
    nullif(btrim(coalesce(p_service, '')), ''),
    case when p_kind = 'cita' then p_starts_at end,
    case when p_kind = 'cita' then p_ends_at end,
    nullif(btrim(coalesce(p_message, '')), ''),
    true
  )
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.submit_pet_care_request(text, text, text, text, text, timestamptz, timestamptz, text, boolean) from public;
grant execute on function public.submit_pet_care_request(text, text, text, text, text, timestamptz, timestamptz, text, boolean) to anon, authenticated;

-- ---------------------------------------------------------------- Sara: confirmar una cita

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
  insert into public.pet_care_slots (starts_at, ends_at, note)
  values (r.starts_at, r.ends_at, left(concat_ws(' · ', r.name, r.pet, r.service), 300))
  returning id into v_slot;
  update public.pet_care_requests set status = 'confirmada', slot_id = v_slot where id = p_id;
  return v_slot;
end;
$$;
revoke all on function public.pet_care_confirm_request(uuid) from public;
grant execute on function public.pet_care_confirm_request(uuid) to authenticated;
