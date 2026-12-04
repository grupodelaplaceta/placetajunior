-- Trabajos del alumnado guardados en el centro (Placeta Junior IO). Se puede repetir sin riesgo.
create table if not exists public.pj_io_trabajos (
  org_id text not null,
  id_alum text not null check (id_alum ~ '^alum_[a-f0-9]{32}$'),
  doc_id text not null check (doc_id ~ '^[A-Za-z0-9_-]{1,40}$'),
  datos text,
  borrado boolean not null default false,
  version integer not null default 1,
  actualizado_en timestamptz not null default now(),
  primary key (org_id, id_alum, doc_id)
);
alter table public.pj_io_trabajos enable row level security;
-- Sin políticas: anon y authenticated no tienen acceso; solo la clave secreta del servidor.
revoke all on public.pj_io_trabajos from anon, authenticated;
grant all on public.pj_io_trabajos to service_role;
