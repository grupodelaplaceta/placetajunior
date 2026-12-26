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
