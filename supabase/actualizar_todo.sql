-- ═══════════════════════════════════════════════════════════════════════
-- Placeta Junior · ACTUALIZACIÓN COMPLETA DE LA BASE DE DATOS (no destructiva)
-- Ejecútalo en el editor SQL de Supabase. Se puede ejecutar varias veces.
-- No borra tablas, columnas ni datos: crea lo que falte (tablas, índices, funciones,
-- vistas, RLS y permisos) y añade las columnas que falten a las tablas que ya existen.
-- Va en una sola transacción: si algo falla, no se cambia nada.
-- Generado a partir de setup_backend_completo.sql y supabase/migrations/0002-0004.
-- ═══════════════════════════════════════════════════════════════════════
set client_min_messages = warning;
begin;


-- ───────────── setup_backend_completo.sql ─────────────
-- Placeta Junior: esquema completo de Centros + Education.
-- Ejecutar una vez en Supabase > SQL Editor con un usuario administrador.
-- anon/authenticated no acceden directamente; el backend usa SUPABASE_SECRET_KEY.

-- (transacción unificada arriba)

create table if not exists public."PJ27_solicitudes" (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  email text not null,
  nombre_centro text not null,
  tipo_centro text not null check (tipo_centro in ('infantil', 'primaria', 'infantil_primaria', 'secundaria', 'otro', 'docente')),
  ciudad text not null,
  codigo_centro_oficial text,
  responsable_nombre text not null,
  responsable_cargo text not null,
  telefono text not null,
  email_contacto text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  motivo_rechazo text,
  creada_en timestamptz not null default now(),
  revisada_en timestamptz,
  revisada_por text
);

create table if not exists public."PJ27_aceptaciones_documentos" (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public."PJ27_solicitudes"(id) on delete cascade,
  user_id uuid not null,
  documento text not null check (documento in ('condiciones', 'privacidad')),
  version text not null,
  aceptada_en timestamptz not null default now(),
  unique (solicitud_id, documento)
);

create table if not exists public."PJ27_organizaciones" (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null unique references public."PJ27_solicitudes"(id),
  nombre text not null,
  codigo_centro text not null unique,
  estado text not null default 'activo' check (estado in ('activo', 'suspendido', 'cerrado')),
  creada_en timestamptz not null default now()
);

create table if not exists public."PJ27_miembros" (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public."PJ27_organizaciones"(id) on delete cascade,
  user_id uuid not null,
  email text not null,
  rol text not null default 'administrador',
  creado_en timestamptz not null default now(),
  unique (org_id, user_id)
);

create table if not exists public."PJ27_rsp_usuarios" (
  email text primary key check (email = lower(email)),
  creado_en timestamptz not null default now()
);

create table if not exists public."PJ27_auditoria" (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  accion text not null,
  detalle jsonb not null default '{}'::jsonb,
  creada_en timestamptz not null default now()
);

create index if not exists "PJ27_solicitudes_user_creada_idx"
  on public."PJ27_solicitudes" (user_id, creada_en desc);
create index if not exists "PJ27_solicitudes_estado_creada_idx"
  on public."PJ27_solicitudes" (estado, creada_en asc);
create index if not exists "PJ27_miembros_user_idx"
  on public."PJ27_miembros" (user_id);
create index if not exists "PJ27_miembros_org_idx"
  on public."PJ27_miembros" (org_id);

-- Estado de Education: un documento JSON versionado como espera lib/education/core/estado.js.
create table if not exists public."PJ27_estado" (
  id text primary key,
  datos jsonb not null,
  version integer not null default 1 check (version > 0),
  actualizado_en timestamptz not null default now()
);

alter table public."PJ27_solicitudes" enable row level security;
alter table public."PJ27_aceptaciones_documentos" enable row level security;
alter table public."PJ27_organizaciones" enable row level security;
alter table public."PJ27_miembros" enable row level security;
alter table public."PJ27_rsp_usuarios" enable row level security;
alter table public."PJ27_auditoria" enable row level security;
alter table public."PJ27_estado" enable row level security;

revoke all on table
  public."PJ27_solicitudes",
  public."PJ27_aceptaciones_documentos",
  public."PJ27_organizaciones",
  public."PJ27_miembros",
  public."PJ27_rsp_usuarios",
  public."PJ27_auditoria",
  public."PJ27_estado"
from anon, authenticated;

grant all on table
  public."PJ27_solicitudes",
  public."PJ27_aceptaciones_documentos",
  public."PJ27_organizaciones",
  public."PJ27_miembros",
  public."PJ27_rsp_usuarios",
  public."PJ27_auditoria",
  public."PJ27_estado"
to service_role;

-- Las funciones y vistas no guardan datos: se quitan y se vuelven a crear por si cambió su forma.
drop function if exists public."PJ27_aprobar_solicitud"(uuid, text);
create or replace function public."PJ27_aprobar_solicitud"(
  p_solicitud uuid,
  p_revisor text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_solicitud public."PJ27_solicitudes"%rowtype;
  v_organizacion_id uuid;
  v_codigo text;
  v_caracteres constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_intento integer;
  v_indice integer;
begin
  if not exists (
    select 1 from public."PJ27_rsp_usuarios" r
    where r.email = lower(trim(p_revisor))
  ) then
    raise exception 'no_autorizado' using errcode = '42501';
  end if;

  select s.* into v_solicitud
  from public."PJ27_solicitudes" s
  where s.id = p_solicitud
  for update;

  if not found then
    raise exception 'solicitud_no_encontrada' using errcode = 'P0001';
  end if;
  if v_solicitud.estado <> 'pendiente' then
    raise exception 'solicitud_no_pendiente' using errcode = 'P0001';
  end if;
  if not exists (
    select 1 from public."PJ27_aceptaciones_documentos" a
    where a.solicitud_id = p_solicitud and a.user_id = v_solicitud.user_id
      and a.documento = 'condiciones' and a.version = '2026-06-01'
  ) or not exists (
    select 1 from public."PJ27_aceptaciones_documentos" a
    where a.solicitud_id = p_solicitud and a.user_id = v_solicitud.user_id
      and a.documento = 'privacidad' and a.version = '2026-06-01'
  ) then
    raise exception 'aceptaciones_incompletas' using errcode = 'P0001';
  end if;

  for v_intento in 1..100 loop
    v_codigo := 'PJ-';
    for v_indice in 1..8 loop
      v_codigo := v_codigo || substr(v_caracteres, floor(random() * length(v_caracteres))::integer + 1, 1);
      if v_indice = 4 then
        v_codigo := v_codigo || '-';
      end if;
    end loop;
    exit when not exists (
      select 1 from public."PJ27_organizaciones" o where o.codigo_centro = v_codigo
    );
    v_codigo := null;
  end loop;

  if v_codigo is null then
    raise exception 'no_se_pudo_generar_codigo' using errcode = 'P0001';
  end if;

  insert into public."PJ27_organizaciones" (solicitud_id, nombre, codigo_centro)
  values (p_solicitud, v_solicitud.nombre_centro, v_codigo)
  returning id into v_organizacion_id;

  insert into public."PJ27_miembros" (org_id, user_id, email, rol)
  values (v_organizacion_id, v_solicitud.user_id, v_solicitud.email, 'administrador');

  update public."PJ27_solicitudes"
  set estado = 'aprobada', revisada_en = now(), revisada_por = lower(trim(p_revisor))
  where id = p_solicitud;

  return jsonb_build_object('organizacion_id', v_organizacion_id, 'codigo_centro', v_codigo);
end;
$function$;

revoke all on function public."PJ27_aprobar_solicitud"(uuid, text) from public, anon, authenticated;
grant execute on function public."PJ27_aprobar_solicitud"(uuid, text) to service_role;

-- Sustituye el correo de ejemplo por la cuenta revisora autorizada y ejecuta la línea:
-- insert into public."PJ27_rsp_usuarios" (email) values ('persona@laplaceta.org') on conflict do nothing;

-- (transacción unificada arriba)

-- Columnas de public."PJ27_solicitudes" (solo se añaden si faltan)
alter table public."PJ27_solicitudes" add column if not exists id uuid default gen_random_uuid();
alter table public."PJ27_solicitudes" add column if not exists user_id uuid;
alter table public."PJ27_solicitudes" add column if not exists email text;
alter table public."PJ27_solicitudes" add column if not exists nombre_centro text;
alter table public."PJ27_solicitudes" add column if not exists tipo_centro text check (tipo_centro in ('infantil', 'primaria', 'infantil_primaria', 'secundaria', 'otro', 'docente'));
alter table public."PJ27_solicitudes" add column if not exists ciudad text;
alter table public."PJ27_solicitudes" add column if not exists codigo_centro_oficial text;
alter table public."PJ27_solicitudes" add column if not exists responsable_nombre text;
alter table public."PJ27_solicitudes" add column if not exists responsable_cargo text;
alter table public."PJ27_solicitudes" add column if not exists telefono text;
alter table public."PJ27_solicitudes" add column if not exists email_contacto text;
alter table public."PJ27_solicitudes" add column if not exists estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada'));
alter table public."PJ27_solicitudes" add column if not exists motivo_rechazo text;
alter table public."PJ27_solicitudes" add column if not exists creada_en timestamptz not null default now();
alter table public."PJ27_solicitudes" add column if not exists revisada_en timestamptz;
alter table public."PJ27_solicitudes" add column if not exists revisada_por text;

-- Columnas de public."PJ27_aceptaciones_documentos" (solo se añaden si faltan)
alter table public."PJ27_aceptaciones_documentos" add column if not exists id uuid default gen_random_uuid();
alter table public."PJ27_aceptaciones_documentos" add column if not exists solicitud_id uuid references public."PJ27_solicitudes"(id) on delete cascade;
alter table public."PJ27_aceptaciones_documentos" add column if not exists user_id uuid;
alter table public."PJ27_aceptaciones_documentos" add column if not exists documento text check (documento in ('condiciones', 'privacidad'));
alter table public."PJ27_aceptaciones_documentos" add column if not exists version text;
alter table public."PJ27_aceptaciones_documentos" add column if not exists aceptada_en timestamptz not null default now();

-- Columnas de public."PJ27_organizaciones" (solo se añaden si faltan)
alter table public."PJ27_organizaciones" add column if not exists id uuid default gen_random_uuid();
alter table public."PJ27_organizaciones" add column if not exists solicitud_id uuid references public."PJ27_solicitudes"(id);
alter table public."PJ27_organizaciones" add column if not exists nombre text;
alter table public."PJ27_organizaciones" add column if not exists codigo_centro text;
alter table public."PJ27_organizaciones" add column if not exists estado text not null default 'activo' check (estado in ('activo', 'suspendido', 'cerrado'));
alter table public."PJ27_organizaciones" add column if not exists creada_en timestamptz not null default now();

-- Columnas de public."PJ27_miembros" (solo se añaden si faltan)
alter table public."PJ27_miembros" add column if not exists id uuid default gen_random_uuid();
alter table public."PJ27_miembros" add column if not exists org_id uuid references public."PJ27_organizaciones"(id) on delete cascade;
alter table public."PJ27_miembros" add column if not exists user_id uuid;
alter table public."PJ27_miembros" add column if not exists email text;
alter table public."PJ27_miembros" add column if not exists rol text not null default 'administrador';
alter table public."PJ27_miembros" add column if not exists creado_en timestamptz not null default now();

-- Columnas de public."PJ27_rsp_usuarios" (solo se añaden si faltan)
alter table public."PJ27_rsp_usuarios" add column if not exists email text check (email = lower(email));
alter table public."PJ27_rsp_usuarios" add column if not exists creado_en timestamptz not null default now();

-- Columnas de public."PJ27_auditoria" (solo se añaden si faltan)
alter table public."PJ27_auditoria" add column if not exists id uuid default gen_random_uuid();
alter table public."PJ27_auditoria" add column if not exists actor text;
alter table public."PJ27_auditoria" add column if not exists accion text;
alter table public."PJ27_auditoria" add column if not exists detalle jsonb not null default '{}'::jsonb;
alter table public."PJ27_auditoria" add column if not exists creada_en timestamptz not null default now();

-- Columnas de public."PJ27_estado" (solo se añaden si faltan)
alter table public."PJ27_estado" add column if not exists id text;
alter table public."PJ27_estado" add column if not exists datos jsonb;
alter table public."PJ27_estado" add column if not exists version integer not null default 1 check (version > 0);
alter table public."PJ27_estado" add column if not exists actualizado_en timestamptz not null default now();


-- ───────────── migrations/0002_pj27_estado_educacion.sql ─────────────
-- Placeta Junior Education: estado del backend de educación (un documento jsonb, versión optimista).
-- Acceso solo desde el servidor (clave secreta). Los clientes no leen ni escriben directamente.

create table if not exists public."PJ27_estado" (
  id text primary key,
  datos jsonb not null,
  version integer not null default 1,
  actualizado_en timestamptz not null default now()
);

alter table public."PJ27_estado" enable row level security;
revoke all on public."PJ27_estado" from anon, authenticated;

-- Columnas de public."PJ27_estado" (solo se añaden si faltan)
alter table public."PJ27_estado" add column if not exists id text;
alter table public."PJ27_estado" add column if not exists datos jsonb;
alter table public."PJ27_estado" add column if not exists version integer not null default 1;
alter table public."PJ27_estado" add column if not exists actualizado_en timestamptz not null default now();


-- ───────────── migrations/0003_pj_retos.sql ─────────────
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
  detalle jsonb not null default '[]'::jsonb
);

-- Vistas de compatibilidad con los nombres del diseño (solo lectura, solo servidor)
-- Las funciones y vistas no guardan datos: se quitan y se vuelven a crear por si cambió su forma.
drop view if exists public.pj_center_users;
drop view if exists public.pj_centers;
create or replace view public.pj_centers with (security_invoker = true) as
  select id, nombre, codigo_centro, estado, creada_en from public."PJ27_organizaciones";
create or replace view public.pj_center_users with (security_invoker = true) as
  select id, org_id as center_id, user_id, email, rol, creado_en from public."PJ27_miembros";

-- Privacidad: borrado de entregas antiguas. Programar con pg_cron, p. ej. cada noche:
--   select public.pj_purgar_entregas(365);
-- Las funciones y vistas no guardan datos: se quitan y se vuelven a crear por si cambió su forma.
drop function if exists public.pj_purgar_entregas(integer);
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

-- Columnas de public.pj_activities (solo se añaden si faltan)
alter table public.pj_activities add column if not exists id uuid default gen_random_uuid();
alter table public.pj_activities add column if not exists org_id uuid references public."PJ27_organizaciones"(id) on delete cascade;
alter table public.pj_activities add column if not exists codigo text check (codigo ~ '^[A-Z0-9][A-Z0-9-]{2,23}$');
alter table public.pj_activities add column if not exists nombre text check (char_length(nombre) between 3 and 80);
alter table public.pj_activities add column if not exists etapa text check (etapa in ('kids', 'pro'));
alter table public.pj_activities add column if not exists modalidad text check (modalidad in ('guiado', 'obligatorio', 'libre', 'proyecto', 'evaluacion'));
alter table public.pj_activities add column if not exists dificultad text not null default 'basica' check (dificultad in ('basica', 'media', 'avanzada'));
alter table public.pj_activities add column if not exists objetivo text not null default '' check (char_length(objetivo) <= 300);
alter table public.pj_activities add column if not exists instrucciones text not null default '' check (char_length(instrucciones) <= 400);
alter table public.pj_activities add column if not exists config jsonb not null default '{}'::jsonb;
alter table public.pj_activities add column if not exists estado text not null default 'borrador' check (estado in ('borrador', 'publicada', 'cerrada', 'archivada'));
alter table public.pj_activities add column if not exists creada_por uuid;
alter table public.pj_activities add column if not exists creada_en timestamptz not null default now();
alter table public.pj_activities add column if not exists actualizada_en timestamptz not null default now();

-- Columnas de public.pj_activity_requirements (solo se añaden si faltan)
alter table public.pj_activity_requirements add column if not exists id uuid default gen_random_uuid();
alter table public.pj_activity_requirements add column if not exists activity_id uuid references public.pj_activities(id) on delete cascade;
alter table public.pj_activity_requirements add column if not exists orden integer check (orden between 1 and 30);
alter table public.pj_activity_requirements add column if not exists definicion jsonb;

-- Columnas de public.pj_activity_publications (solo se añaden si faltan)
alter table public.pj_activity_publications add column if not exists id uuid default gen_random_uuid();
alter table public.pj_activity_publications add column if not exists activity_id uuid references public.pj_activities(id) on delete cascade;
alter table public.pj_activity_publications add column if not exists ambito text check (ambito in ('publico', 'codigo'));
alter table public.pj_activity_publications add column if not exists acceso_hash text;
alter table public.pj_activity_publications add column if not exists activa boolean not null default true;
alter table public.pj_activity_publications add column if not exists publicada_en timestamptz not null default now();
alter table public.pj_activity_publications add column if not exists cerrada_en timestamptz;

-- Columnas de public.pj_activity_attempts (solo se añaden si faltan)
alter table public.pj_activity_attempts add column if not exists id uuid default gen_random_uuid();
alter table public.pj_activity_attempts add column if not exists activity_id uuid references public.pj_activities(id) on delete cascade;
alter table public.pj_activity_attempts add column if not exists intento_ref text check (intento_ref ~ '^[A-Z2-9]{6}$');
alter table public.pj_activity_attempts add column if not exists identificador text check (identificador is null or char_length(identificador) <= 40);
alter table public.pj_activity_attempts add column if not exists creado_en timestamptz not null default now();
alter table public.pj_activity_attempts add column if not exists ultima_entrega_en timestamptz not null default now();
alter table public.pj_activity_attempts add column if not exists n_entregas integer not null default 0;

-- Columnas de public.pj_activity_submissions (solo se añaden si faltan)
alter table public.pj_activity_submissions add column if not exists id uuid default gen_random_uuid();
alter table public.pj_activity_submissions add column if not exists attempt_id uuid references public.pj_activity_attempts(id) on delete cascade;
alter table public.pj_activity_submissions add column if not exists programa jsonb check (octet_length(programa::text) <= 65536);
alter table public.pj_activity_submissions add column if not exists huella text;
alter table public.pj_activity_submissions add column if not exists enviada_en timestamptz not null default now();

-- Columnas de public.pj_activity_results (solo se añaden si faltan)
alter table public.pj_activity_results add column if not exists submission_id uuid references public.pj_activity_submissions(id) on delete cascade;
alter table public.pj_activity_results add column if not exists cumplidos integer;
alter table public.pj_activity_results add column if not exists total integer;
alter table public.pj_activity_results add column if not exists porcentaje integer check (porcentaje between 0 and 100);
alter table public.pj_activity_results add column if not exists superado boolean;
alter table public.pj_activity_results add column if not exists detalle jsonb not null default '[]'::jsonb;


-- ───────────── migrations/0004_pj_contenido_ajustes.sql ─────────────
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

-- Columnas de public.pj_contenido_ajustes (solo se añaden si faltan)
alter table public.pj_contenido_ajustes add column if not exists actividad_id text check (actividad_id ~ '^[A-Za-z0-9_.:-]{1,100}$');
alter table public.pj_contenido_ajustes add column if not exists titulos jsonb not null default '{}'::jsonb;
alter table public.pj_contenido_ajustes add column if not exists descripciones jsonb not null default '{}'::jsonb;
alter table public.pj_contenido_ajustes add column if not exists categoria text check (categoria is null or char_length(categoria) <= 80);
alter table public.pj_contenido_ajustes add column if not exists edad text check (edad is null or char_length(edad) <= 20);
alter table public.pj_contenido_ajustes add column if not exists miniaturas jsonb not null default '{}'::jsonb;
alter table public.pj_contenido_ajustes add column if not exists miniatura_diseno jsonb;
alter table public.pj_contenido_ajustes add column if not exists miniatura_version bigint not null default 0;
alter table public.pj_contenido_ajustes add column if not exists eliminada boolean not null default false;
alter table public.pj_contenido_ajustes add column if not exists eliminada_en timestamptz;
alter table public.pj_contenido_ajustes add column if not exists actualizada_por text;
alter table public.pj_contenido_ajustes add column if not exists actualizada_en timestamptz not null default now();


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

commit;

-- ───────────── migrations/0007_pj_contenido_rendimiento.sql ─────────────
-- Los listados no deben leer las miniaturas (data URL en base64): basta saber qué idiomas tienen.
alter table public.pj_contenido_ajustes add column if not exists miniatura_idiomas text[] generated always as (
  array_remove(array[
    case when miniaturas ? 'es' then 'es' end,
    case when miniaturas ? 'ca' then 'ca' end,
    case when miniaturas ? 'eu' then 'eu' end,
    case when miniaturas ? 'en' then 'en' end
  ], null)
) stored;

-- Margen para el servidor (anon y authenticated no cambian).
alter role service_role set statement_timeout = '15s';

notify pgrst, 'reload config';
notify pgrst, 'reload schema';
