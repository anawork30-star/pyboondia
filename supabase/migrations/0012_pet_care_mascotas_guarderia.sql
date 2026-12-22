-- SALVUS: fichas de mascotas y guardería (cupos, entradas, salidas y fechas bloqueadas).
-- Solo aditivo y re-ejecutable. Requiere haber corrido 0008. Todo es privado: solo la administradora.

create table if not exists public.pet_care_pets (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  species text not null default 'Perro' check (char_length(species) <= 30),
  breed text check (breed is null or char_length(breed) <= 60),
  birth_date date check (birth_date is null or birth_date <= current_date),
  owner_name text not null check (char_length(btrim(owner_name)) between 2 and 80),
  owner_email text check (owner_email is null or char_length(owner_email) <= 120),
  owner_phone text check (owner_phone is null or char_length(owner_phone) <= 30),
  notes text check (notes is null or char_length(notes) <= 2000),
  photo_path text check (photo_path is null or char_length(photo_path) <= 200),
  created_at timestamptz not null default now()
);

create table if not exists public.pet_care_settings (
  id boolean primary key default true check (id),
  capacity int not null default 3 check (capacity between 1 and 50)
);
insert into public.pet_care_settings (id) values (true) on conflict do nothing;

create table if not exists public.pet_care_blocked_dates (
  day date primary key,
  reason text check (reason is null or char_length(reason) <= 200)
);

create table if not exists public.pet_care_stays (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pet_care_pets (id) on delete cascade,
  check_in date not null,
  check_out date not null,
  status text not null default 'reservada' check (status in ('reservada', 'en_casa', 'finalizada', 'cancelada')),
  notes text check (notes is null or char_length(notes) <= 1000),
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  created_at timestamptz not null default now(),
  check (check_out >= check_in and check_out - check_in <= 90)
);
create index if not exists pet_care_stays_dates_idx on public.pet_care_stays (check_in, check_out);
create index if not exists pet_care_stays_pet_idx on public.pet_care_stays (pet_id);

-- ---------------------------------------------------------------- Cupos y fechas bloqueadas

create or replace function public.pet_care_check_stay()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  d date;
  cap int;
begin
  -- Cancelar, finalizar o registrar la entrada nunca ocupa cupo nuevo.
  if new.status in ('cancelada', 'finalizada') then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status in ('reservada', 'en_casa')
     and new.check_in = old.check_in and new.check_out = old.check_out and new.pet_id = old.pet_id then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtext('pet_care_stays'));
  select capacity into cap from public.pet_care_settings where id;

  if exists (select 1 from public.pet_care_blocked_dates b where b.day between new.check_in and new.check_out) then
    raise exception 'DATE_BLOCKED';
  end if;

  if exists (
    select 1 from public.pet_care_stays s
    where s.pet_id = new.pet_id and s.id <> new.id and s.status in ('reservada', 'en_casa')
      and s.check_in <= new.check_out and s.check_out >= new.check_in
  ) then
    raise exception 'PET_ALREADY_BOOKED';
  end if;

  for d in select generate_series(new.check_in, new.check_out, interval '1 day')::date loop
    if (select count(*) from public.pet_care_stays s
        where s.id <> new.id and s.status in ('reservada', 'en_casa') and d between s.check_in and s.check_out) >= cap then
      raise exception 'CAPACITY_FULL';
    end if;
  end loop;
  return new;
end;
$$;

drop trigger if exists pet_care_stays_check on public.pet_care_stays;
create trigger pet_care_stays_check before insert or update on public.pet_care_stays
  for each row execute function public.pet_care_check_stay();

-- ---------------------------------------------------------------- Permisos

alter table public.pet_care_pets enable row level security;
alter table public.pet_care_settings enable row level security;
alter table public.pet_care_blocked_dates enable row level security;
alter table public.pet_care_stays enable row level security;

revoke all on public.pet_care_pets, public.pet_care_settings, public.pet_care_blocked_dates, public.pet_care_stays from anon, authenticated;
grant select, insert, update, delete on public.pet_care_pets, public.pet_care_blocked_dates, public.pet_care_stays to authenticated;
grant select, update on public.pet_care_settings to authenticated;

do $$
declare t text;
begin
  foreach t in array array['pet_care_pets', 'pet_care_settings', 'pet_care_blocked_dates', 'pet_care_stays'] loop
    execute format('drop policy if exists %I on public.%I', t || '_admin', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_pet_care_admin()) with check (public.is_pet_care_admin())', t || '_admin', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- Fotos (bucket privado)

do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('pet-care-pets', 'pet-care-pets', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
    on conflict (id) do nothing;
    execute 'drop policy if exists pet_care_pets_photos_admin on storage.objects';
    execute $p$create policy pet_care_pets_photos_admin on storage.objects for all to authenticated
      using (bucket_id = 'pet-care-pets' and public.is_pet_care_admin())
      with check (bucket_id = 'pet-care-pets' and public.is_pet_care_admin())$p$;
  end if;
end $$;
