-- Placeta Junior · Administración de contenidos
-- Ajustes del equipo sobre las actividades ya publicadas (que viven en RSP): título, descripción,
-- categoría, edad y miniaturas por idioma, y la retirada de una actividad del catálogo.
-- Solo el servidor (clave secreta) lee y escribe; el navegador recibe una lista pública sin datos personales.
create table if not exists public.pj_contenido_ajustes (
  actividad_id text primary key check (actividad_id ~ '^[A-Za-z0-9_.:-]{1,100}$'),
  titulos jsonb not null default '{}'::jsonb,
  descripciones jsonb not null default '{}'::jsonb,
  categoria text check (categoria is null or char_length(categoria) <= 80),
  edad text check (edad is null or char_length(edad) <= 20),
  miniaturas jsonb not null default '{}'::jsonb,
  miniatura_diseno jsonb,
  miniatura_version bigint not null default 0,
  eliminada boolean not null default false,
  eliminada_en timestamptz,
  actualizada_por text not null,
  actualizada_en timestamptz not null default now()
);
alter table public.pj_contenido_ajustes enable row level security;
-- Sin políticas: anon y authenticated no tienen acceso; solo la clave secreta del servidor.
revoke all on public.pj_contenido_ajustes from anon, authenticated;
grant all on public.pj_contenido_ajustes to service_role;
