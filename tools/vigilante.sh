#!/usr/bin/env bash
# Vigilante de Supabase: si la base de datos no responde tres veces seguidas, reinicia el proyecto
# (como mucho una vez por hora) y deja el aviso en una incidencia de GitHub.
set -euo pipefail

REF="${SUPABASE_REF:-htikrqaywapshlkdonvs}"
# Clave publicable: es pública por diseño (RLS limita lo que puede leer).
KEY="${SUPABASE_PUBLISHABLE_KEY:-sb_publishable_6zghK_h6GVLayedsny2SgQ_NrlWB1Do}"
INTENTOS="${INTENTOS:-3}"
ESPERA="${ESPERA:-60}"
ETIQUETA=vigilante

# Sin respuesta (000) o error 5xx = caída. La consulta lee como mucho una fila.
responde() {
  local c
  c=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 -H "apikey: $KEY" \
    "https://$REF.supabase.co/rest/v1/taxes?select=*&limit=1") || c=000
  echo "Respuesta: $c"
  [[ "$c" != 000 && "$c" -lt 500 ]]
}

abierta() { gh issue list --label "$ETIQUETA" --state open --json number --jq '.[0].number // empty'; }

for ((i = 1; i <= INTENTOS; i++)); do
  if responde; then
    n=$(abierta)
    if [[ -n "$n" ]]; then gh issue close "$n" --comment "La base de datos vuelve a responder."; fi
    exit 0
  fi
  if ((i < INTENTOS)); then sleep "$ESPERA"; fi
done

reciente=$(gh issue list --label "$ETIQUETA" --state all --limit 20 --json createdAt \
  --jq '[.[] | select((.createdAt | fromdateiso8601) > (now - 3600))] | length')
if ((reciente > 0)); then
  echo "Sigue caída; ya hubo un aviso o reinicio en la última hora."
  exit 1
fi

if [[ -z "${SUPABASE_ACCESS_TOKEN:-}" ]]; then
  resultado="No se ha reiniciado: falta el secreto SUPABASE_ACCESS_TOKEN."
else
  codigo=$(curl -s -o /dev/null -w '%{http_code}' --max-time 60 -X POST \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
    "https://api.supabase.com/v1/projects/$REF/restart") || codigo=000
  resultado="Reinicio solicitado; la API de Supabase ha respondido $codigo (200 = aceptado)."
fi
echo "$resultado"
gh label create "$ETIQUETA" --color B60205 --force
gh issue create --label "$ETIQUETA" --title "La base de datos no responde" \
  --body "$INTENTOS intentos fallidos seguidos. $resultado"
exit 1
