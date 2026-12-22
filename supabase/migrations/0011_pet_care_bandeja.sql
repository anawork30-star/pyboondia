-- SALVUS: estados de la bandeja de mensajes (respondida, archivada) y servicio de guardería.
-- Solo aditivo y re-ejecutable. Requiere haber corrido 0010.

alter table public.pet_care_requests drop constraint if exists pet_care_requests_status_check;
alter table public.pet_care_requests add constraint pet_care_requests_status_check
  check (status in ('pendiente', 'confirmada', 'rechazada', 'leida', 'respondida', 'archivada'));
