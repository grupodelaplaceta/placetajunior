# Despliegue seguro de Code y Centros (acciones humanas previas a publicar)

Estas acciones afectan a producción: **las hace una persona responsable**, no el asistente.

## 1. Rate limit en el borde (DEV-001)
En Vercel > Firewall: regla de límite de peticiones para `/api/code/*` (p. ej. 60 por minuto y por IP; acción: bloquear o desafío). El código ya limita en servidor: máx. 400 intentos nuevos por reto y hora, y 60 entregas por intento, pero el límite por origen solo puede aplicarse en el borde.

## 2. Programar la purga de entregas (DEV-004)
Tras ejecutar `0003_pj_retos.sql`, en Supabase (pg_cron) y con el plazo aprobado (se propone 365 días):
```sql
select cron.schedule('pj-purgar-entregas', '15 3 * * *', $$select public.pj_purgar_entregas(365)$$);
```
Documentar el plazo definitivo en el README.

## 3. Variables de entorno
Las de `.env.example`, distintas por entorno. Ya **no** se necesita una clave de firma de comprobantes (se eliminaron).

## 4. Activar en GitHub
Secret scanning, push protection, CodeQL, Dependabot (el archivo ya existe), protección de rama `main` con revisión obligatoria y CODEOWNERS (requiere los usuarios o equipos reales) para `api/`, `lib/`, `supabase/` y `vercel.json`.

## 5. Comprobar cabeceras reales
Con la URL desplegada: `bash scripts/check-headers.sh <url>` de la skill DEVAI y guardar el resultado en `docs/audits/`. Verificar en particular que `/code`, `/code/vista.html` y `/code/retos/WEB-001` devuelven la CSP.

## 6. Pruebas con base de datos real
Ejecutar la migración en un proyecto de pruebas y probar RLS por rol (TECH-004) antes de producción.
