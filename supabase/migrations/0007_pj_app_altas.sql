-- Placeta Junior · Solicitudes de alta Junior hechas desde la app por un tutor identificado con PlacetaID.
-- Datos mínimos: nombre del menor, fecha de nacimiento, DIP del tutor y versiones aceptadas.
-- Solo el servidor (clave secreta) tiene acceso. NO aplicar sin el visto bueno de protección de datos.
create table if not exists public.pj_app_altas (
  id uuid primary key default gen_random_uuid(),
  tutor_dip text not null check (char_length(tutor_dip) between 5 and 20),
  nombre text not null check (char_length(nombre) between 1 and 40),
  fecha_nacimiento date not null,
  terminos_version text not null,
  privacidad_version text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  creada timestamptz not null default now(),
  unique (tutor_dip, nombre, fecha_nacimiento)
);
alter table public.pj_app_altas enable row level security;
revoke all on public.pj_app_altas from anon, authenticated;
grant all on public.pj_app_altas to service_role;
