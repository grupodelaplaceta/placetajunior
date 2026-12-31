-- Placeta Junior · Estrellas y puntos de cada menor, y su cambio por placetas (10 puntos = 1 Pz). Idempotente.
-- Sin datos personales: el menor es un identificador opaco (HMAC) que solo sabe calcular el servidor.
-- De cada actividad cuenta el mejor resultado una sola vez: repetirla no da más puntos.
create table if not exists public.pj_puntos (
  menor text not null check (menor ~ '^[A-Za-z0-9_-]{16}$'),
  actividad text not null check (actividad ~ '^[A-Za-z0-9_.-]{1,80}$'),
  verdes integer not null default 0 check (verdes between 0 and 60),
  rojos integer not null default 0 check (rojos between 0 and 60),
  estrellas integer not null default 0 check (estrellas between 0 and 3),
  actualizado timestamptz not null default now(),
  primary key (menor, actividad)
);
-- hecho: placetas ya cambiadas; pendiente: hasta dónde llega un cambio empezado y sin confirmar
create table if not exists public.pj_canjes (
  menor text not null check (menor ~ '^[A-Za-z0-9_-]{16}$'),
  tipo text not null check (tipo in ('verdes', 'rojos')),
  hecho integer not null default 0 check (hecho >= 0),
  pendiente integer,
  actualizado timestamptz not null default now(),
  primary key (menor, tipo),
  check (pendiente is null or pendiente > hecho)
);
alter table public.pj_puntos enable row level security;
alter table public.pj_canjes enable row level security;
revoke all on public.pj_puntos, public.pj_canjes from anon, authenticated;
grant all on public.pj_puntos, public.pj_canjes to service_role;

create or replace function public.pj_puntos_guardar(p_menor text, p_actividad text, p_verdes integer, p_rojos integer, p_estrellas integer)
returns void language sql set search_path = public as $$
  insert into public.pj_puntos as p (menor, actividad, verdes, rojos, estrellas)
  values (p_menor, p_actividad, least(greatest(p_verdes, 0), 60), least(greatest(p_rojos, 0), 60), least(greatest(p_estrellas, 0), 3))
  on conflict (menor, actividad) do update set verdes = greatest(p.verdes, excluded.verdes), rojos = greatest(p.rojos, excluded.rojos),
    estrellas = greatest(p.estrellas, excluded.estrellas), actualizado = now()
$$;

create or replace function public.pj_puntos_resumen(p_menor text) returns json language sql stable set search_path = public as $$
  with s as (select coalesce(sum(verdes), 0)::int v, coalesce(sum(rojos), 0)::int r,
      coalesce(json_object_agg(actividad, estrellas) filter (where estrellas > 0), '{}'::json) e from public.pj_puntos where menor = p_menor),
    c as (select coalesce(max(hecho) filter (where tipo = 'verdes'), 0) v, coalesce(max(hecho) filter (where tipo = 'rojos'), 0) r from public.pj_canjes where menor = p_menor)
  select json_build_object('verdes', greatest(s.v - c.v * 10, 0), 'rojos', greatest(s.r - c.r * 10, 0),
    'cambiables', greatest(s.v / 10 - c.v, 0) + greatest(s.r / 10 - c.r, 0), 'estrellas', s.e) from s, c
$$;

-- Empieza un cambio, o devuelve el que quedó a medias con los mismos límites: así el banco reconoce la referencia y no paga dos veces
create or replace function public.pj_canje_empezar(p_menor text, p_tipo text) returns json language plpgsql set search_path = public as $$
declare c public.pj_canjes; total integer;
begin
  insert into public.pj_canjes (menor, tipo) values (p_menor, p_tipo) on conflict do nothing;
  select * into c from public.pj_canjes where menor = p_menor and tipo = p_tipo for update;
  if c.pendiente is null then
    select coalesce(sum(case when p_tipo = 'verdes' then verdes else rojos end), 0) / 10 into total from public.pj_puntos where menor = p_menor;
    if total <= c.hecho then return json_build_object('desde', c.hecho, 'hasta', c.hecho); end if;
    update public.pj_canjes set pendiente = total, actualizado = now() where menor = p_menor and tipo = p_tipo;
    c.pendiente := total;
  end if;
  return json_build_object('desde', c.hecho, 'hasta', c.pendiente);
end $$;

create or replace function public.pj_canje_acabar(p_menor text, p_tipo text, p_hasta integer) returns void language sql set search_path = public as $$
  update public.pj_canjes set hecho = p_hasta, pendiente = null, actualizado = now() where menor = p_menor and tipo = p_tipo and pendiente = p_hasta
$$;

revoke execute on function public.pj_puntos_guardar(text, text, integer, integer, integer), public.pj_puntos_resumen(text),
  public.pj_canje_empezar(text, text), public.pj_canje_acabar(text, text, integer) from public, anon, authenticated;
grant execute on function public.pj_puntos_guardar(text, text, integer, integer, integer), public.pj_puntos_resumen(text),
  public.pj_canje_empezar(text, text), public.pj_canje_acabar(text, text, integer) to service_role;
