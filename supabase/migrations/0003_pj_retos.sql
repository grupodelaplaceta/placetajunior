-- Placeta Junior Code · retos con requisitos, entregas anónimas y resultados
-- Se ejecuta DESPUÉS de setup_backend_completo.sql.
--
-- Principio: el alumnado NO tiene cuentas. Solo existen cuentas en Placeta Junior Centros
-- (las tablas PJ27_* que ya existen). Aquí no se guarda nombre, correo, IP ni agente de usuario
-- de nadie que entregue un reto: solo un identificador aleatorio de intento y, si el docente
-- lo pide, un código de clase que gestiona el propio docente.
--
-- Equivalencias con el diseño conceptual (se reutiliza lo que ya existe, sin duplicar):
--   pj_centers       = PJ27_organizaciones   (vista pj_centers)
--   pj_center_users  = PJ27_miembros         (vista pj_center_users; rol 'administrador' o 'docente')

create table if not exists public.pj_activities (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public."PJ27_organizaciones"(id) on delete cascade,
  codigo text not null unique check (codigo ~ '^[A-Z0-9][A-Z0-9-]{2,23}$'),
  nombre text not null check (char_length(nombre) between 3 and 80),
  etapa text not null check (etapa in ('kids', 'pro')),
  modalidad text not null check (modalidad in ('guiado', 'obligatorio', 'libre', 'proyecto', 'evaluacion')),
  dificultad text not null default 'basica' check (dificultad in ('basica', 'media', 'avanzada')),
  objetivo text not null default '' check (char_length(objetivo) <= 300),
  instrucciones text not null default '' check (char_length(instrucciones) <= 400),
  -- bloques_permitidos, bloques_obligatorios, pasos, min_bloques, umbral, pide_identificador, max_intentos
  config jsonb not null default '{}'::jsonb,
  estado text not null default 'borrador' check (estado in ('borrador', 'publicada', 'cerrada', 'archivada')),
  creada_por uuid not null,
  creada_en timestamptz not null default now(),
  actualizada_en timestamptz not null default now()
);

create table if not exists public.pj_activity_requirements (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.pj_activities(id) on delete cascade,
  orden integer not null check (orden between 1 and 30),
  -- {id, tipo:'bloque'|'resultado'|'orden', bloque, params, etiqueta, pista, ...}
  definicion jsonb not null,
  unique (activity_id, orden)
);

create table if not exists public.pj_activity_publications (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.pj_activities(id) on delete cascade,
  ambito text not null check (ambito in ('publico', 'codigo')),
  -- Solo se guarda el hash del código de acceso: el docente lo ve una vez al publicar
  acceso_hash text,
  activa boolean not null default true,
  publicada_en timestamptz not null default now(),
  cerrada_en timestamptz,
  check ((ambito = 'codigo') = (acceso_hash is not null))
);
create unique index if not exists pj_publication_activa_idx
  on public.pj_activity_publications (activity_id) where activa;

create table if not exists public.pj_activity_attempts (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.pj_activities(id) on delete cascade,
  intento_ref text not null check (intento_ref ~ '^[A-Z2-9]{6}$'),
  -- Código de clase / identificador anónimo que el docente reparte (nunca nombre ni correo)
  identificador text check (identificador is null or char_length(identificador) <= 40),
  creado_en timestamptz not null default now(),
  ultima_entrega_en timestamptz not null default now(),
  n_entregas integer not null default 0,
  unique (activity_id, intento_ref)
);
create index if not exists pj_attempts_ident_idx on public.pj_activity_attempts (activity_id, identificador);

create table if not exists public.pj_activity_submissions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.pj_activity_attempts(id) on delete cascade,
  programa jsonb not null check (octet_length(programa::text) <= 65536),
  huella text not null,
  enviada_en timestamptz not null default now()
);
create index if not exists pj_submissions_attempt_idx on public.pj_activity_submissions (attempt_id, enviada_en desc);

create table if not exists public.pj_activity_results (
  submission_id uuid primary key references public.pj_activity_submissions(id) on delete cascade,
  cumplidos integer not null,
  total integer not null,
  porcentaje integer not null check (porcentaje between 0 and 100),
  superado boolean not null,
  -- [{id, ok, nivel}] sin textos del alumno
  detalle jsonb not null default '[]'::jsonb,
  firma text not null
);

-- Vistas de compatibilidad con los nombres del diseño (solo lectura, solo servidor)
create or replace view public.pj_centers with (security_invoker = true) as
  select id, nombre, codigo_centro, estado, creada_en from public."PJ27_organizaciones";
create or replace view public.pj_center_users with (security_invoker = true) as
  select id, org_id as center_id, user_id, email, rol, creado_en from public."PJ27_miembros";

-- Privacidad: borrado de entregas antiguas. Programar con pg_cron, p. ej. cada noche:
--   select public.pj_purgar_entregas(365);
create or replace function public.pj_purgar_entregas(dias integer default 365)
returns integer language plpgsql security definer set search_path = public as $$
declare borradas integer;
begin
  delete from public.pj_activity_attempts where ultima_entrega_en < now() - make_interval(days => dias);
  get diagnostics borradas = row_count;
  return borradas;
end $$;
revoke all on function public.pj_purgar_entregas(integer) from public, anon, authenticated;
grant execute on function public.pj_purgar_entregas(integer) to service_role;

alter table public.pj_activities enable row level security;
alter table public.pj_activity_requirements enable row level security;
alter table public.pj_activity_publications enable row level security;
alter table public.pj_activity_attempts enable row level security;
alter table public.pj_activity_submissions enable row level security;
alter table public.pj_activity_results enable row level security;

revoke all on table public.pj_activities, public.pj_activity_requirements, public.pj_activity_publications,
  public.pj_activity_attempts, public.pj_activity_submissions, public.pj_activity_results,
  public.pj_centers, public.pj_center_users from anon, authenticated;
grant all on table public.pj_activities, public.pj_activity_requirements, public.pj_activity_publications,
  public.pj_activity_attempts, public.pj_activity_submissions, public.pj_activity_results,
  public.pj_centers, public.pj_center_users to service_role;
