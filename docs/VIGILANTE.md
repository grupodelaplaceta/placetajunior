# Vigilante de Supabase

`.github/workflows/vigilante.yml` ejecuta `tools/vigilante.sh` cada 5 minutos (GitHub puede retrasarlo).
Si la base de datos falla 3 veces seguidas (sin respuesta o error 5xx), reinicia el proyecto, como mucho
una vez por hora, y abre una incidencia con la etiqueta `vigilante`, que se cierra al recuperarse.

## Puesta en marcha

1. En Supabase, crear un token de acceso limitado a este proyecto, con el permiso `project_admin_write`.
2. En GitHub: Settings → Secrets and variables → Actions → `SUPABASE_ACCESS_TOKEN`.

Sin el secreto solo avisa. El token no se escribe nunca en el repositorio.

## Límites

- No está comprobado que el reinicio responda con el servidor colgado.
- GitHub desactiva las tareas programadas tras 60 días sin actividad en el repositorio.
