-- Placeta Junior · Premios de las actividades de Nadal (adornos que se recogen en el puesto).
-- Sin datos personales: cada dispositivo se identifica con un número aleatorio, guardado solo como huella.
-- Toda la contabilidad va en funciones que bloquean la fila del premio: dos peticiones a la vez
-- nunca pueden llevarse la misma unidad. Solo el servidor (clave secreta) tiene acceso.
create table if not exists public.pj_premios (
  premio text primary key check (premio in ('floc', 'regal', 'galeta')),
  total integer not null default 0 check (total between 0 and 100000),
  activo boolean not null default false
);
insert into public.pj_premios (premio) values ('floc'), ('regal'), ('galeta') on conflict do nothing;

create table if not exists public.pj_vales (
  id uuid primary key default gen_random_uuid(),
  premio text not null references public.pj_premios (premio),
  dispositivo text not null check (dispositivo ~ '^[a-f0-9]{64}$'),
  estado text not null check (estado in ('reservado', 'ganado', 'entregado')),
  codigo text unique,
  creado timestamptz not null default now(),
  caduca timestamptz,
  entregado timestamptz,
  unique (premio, dispositivo)
);
alter table public.pj_premios enable row level security;
alter table public.pj_vales enable row level security;
revoke all on public.pj_premios, public.pj_vales from anon, authenticated;
grant all on public.pj_premios, public.pj_vales to service_role;

-- Unidades libres: total menos vales ganados o entregados y reservas todavía vivas
create or replace function public.pj_premio_libres(p_premio text) returns integer language sql stable as $$
  select p.total - (select count(*)::int from public.pj_vales v where v.premio = p.premio
    and (v.estado <> 'reservado' or v.caduca > now()))
  from public.pj_premios p where p.premio = p_premio
$$;

create or replace function public.pj_premios_estado() returns json language sql stable as $$
  select coalesce(json_agg(json_build_object(
    'premio', p.premio, 'activo', p.activo, 'total', p.total, 'libres', greatest(public.pj_premio_libres(p.premio), 0),
    'reservados', (select count(*) from public.pj_vales v where v.premio = p.premio and v.estado = 'reservado' and v.caduca > now()),
    'ganados', (select count(*) from public.pj_vales v where v.premio = p.premio and v.estado = 'ganado'),
    'entregados', (select count(*) from public.pj_vales v where v.premio = p.premio and v.estado = 'entregado')
  ) order by p.premio), '[]'::json) from public.pj_premios p
$$;

-- Ajuste de existencias desde administración, atómico (bloquea la fila): suma o resta unidades (p_delta)
-- o fija cuántas quedan libres ahora (p_libres). Nunca baja de lo ya repartido, reservado o ganado.
create or replace function public.pj_premio_ajustar(p_premio text, p_delta integer default 0, p_libres integer default null) returns json language plpgsql as $$
declare p public.pj_premios; usados integer; nuevo integer;
begin
  select * into p from public.pj_premios where premio = p_premio for update;
  if not found then return json_build_object('estado', 'no_existe'); end if;
  usados := p.total - public.pj_premio_libres(p_premio);
  nuevo := case when p_libres is not null then usados + p_libres else p.total + p_delta end;
  if nuevo < usados then return json_build_object('estado', 'por_debajo', 'minimo', usados); end if;
  if nuevo > 100000 then return json_build_object('estado', 'demasiado'); end if;
  update public.pj_premios set total = nuevo where premio = p_premio;
  return json_build_object('estado', 'ok', 'total', nuevo, 'libres', nuevo - usados);
end $$;

create or replace function public.pj_vale_reservar(p_premio text, p_disp text) returns json language plpgsql as $$
declare p public.pj_premios; v public.pj_vales;
begin
  select * into p from public.pj_premios where premio = p_premio for update;
  if not found then return json_build_object('estado', 'cerrado'); end if;
  select * into v from public.pj_vales where premio = p_premio and dispositivo = p_disp;
  if found and v.estado <> 'reservado' then
    return json_build_object('estado', v.estado, 'id', v.id, 'codigo', v.codigo);
  end if;
  if not p.activo then return json_build_object('estado', 'cerrado'); end if;
  if found and v.caduca > now() then
    update public.pj_vales set caduca = now() + interval '10 minutes' where id = v.id;
    return json_build_object('estado', 'reservado', 'id', v.id);
  end if;
  delete from public.pj_vales where premio = p_premio and estado = 'reservado' and caduca <= now();
  if public.pj_premio_libres(p_premio) <= 0 then
    if exists (select 1 from public.pj_vales where premio = p_premio and estado = 'reservado') then
      return json_build_object('estado', 'todo_reservado');
    end if;
    return json_build_object('estado', 'agotado');
  end if;
  insert into public.pj_vales (premio, dispositivo, estado, caduca)
    values (p_premio, p_disp, 'reservado', now() + interval '10 minutes') returning * into v;
  return json_build_object('estado', 'reservado', 'id', v.id);
end $$;

-- Mientras el niño juega, la reserva se renueva (como máximo 30 minutos en total)
create or replace function public.pj_vale_latido(p_id uuid, p_disp text) returns json language plpgsql as $$
begin
  update public.pj_vales set caduca = least(now() + interval '10 minutes', creado + interval '30 minutes')
    where id = p_id and dispositivo = p_disp and estado = 'reservado' and caduca > now();
  return json_build_object('ok', found);
end $$;

create or replace function public.pj_vale_liberar(p_id uuid, p_disp text) returns json language plpgsql as $$
begin
  delete from public.pj_vales where id = p_id and dispositivo = p_disp and estado = 'reservado';
  return json_build_object('ok', found);
end $$;

create or replace function public.pj_vale_ganar(p_premio text, p_disp text, p_codigo text) returns json language plpgsql as $$
declare p public.pj_premios; v public.pj_vales;
begin
  select * into p from public.pj_premios where premio = p_premio for update;
  select * into v from public.pj_vales where premio = p_premio and dispositivo = p_disp;
  if not found then return json_build_object('estado', 'sin_reserva'); end if;
  if v.estado <> 'reservado' then return json_build_object('estado', v.estado, 'id', v.id, 'codigo', v.codigo); end if;
  if v.creado > now() - interval '8 seconds' then return json_build_object('estado', 'demasiado_pronto'); end if;
  -- Reserva caducada (móvil dormido): solo se concede si aún queda una unidad libre
  if v.caduca <= now() and public.pj_premio_libres(p_premio) <= 0 then return json_build_object('estado', 'agotado'); end if;
  update public.pj_vales set estado = 'ganado', codigo = p_codigo, caduca = null where id = v.id;
  return json_build_object('estado', 'ganado', 'id', v.id, 'codigo', p_codigo);
end $$;

create or replace function public.pj_vale_entregar(p_codigo text) returns json language plpgsql as $$
declare v public.pj_vales;
begin
  select * into v from public.pj_vales where codigo = p_codigo for update;
  if not found then return json_build_object('estado', 'no_existe'); end if;
  if v.estado = 'entregado' then return json_build_object('estado', 'ya_entregado', 'premio', v.premio, 'cuando', v.entregado); end if;
  update public.pj_vales set estado = 'entregado', entregado = now() where id = v.id;
  return json_build_object('estado', 'entregado', 'premio', v.premio);
end $$;

revoke execute on function public.pj_premio_libres(text), public.pj_premio_ajustar(text, integer, integer), public.pj_premios_estado(), public.pj_vale_reservar(text, text),
  public.pj_vale_latido(uuid, text), public.pj_vale_liberar(uuid, text), public.pj_vale_ganar(text, text, text),
  public.pj_vale_entregar(text) from public, anon, authenticated;
grant execute on function public.pj_premio_libres(text), public.pj_premio_ajustar(text, integer, integer), public.pj_premios_estado(), public.pj_vale_reservar(text, text),
  public.pj_vale_latido(uuid, text), public.pj_vale_liberar(uuid, text), public.pj_vale_ganar(text, text, text),
  public.pj_vale_entregar(text) to service_role;
