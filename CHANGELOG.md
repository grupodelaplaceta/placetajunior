# Changelog
Formato Keep a Changelog; versionado semantico.

## [Sin publicar] - 6.0.0
### Añadido
- Placeta Junior Code: retos web con requisitos comprobables (conectado, completo, ejecutable, resultado simulado), cinco modalidades y 11 retos oficiales.
- Más de 30 bloques: estilos (letra, tamaño, color, animación, bordes, sombras, fondos degradados), columnas, variables, campos, condiciones «Si…», temporizador, sonidos y acciones sobre elementos con nombre.
- Taller libre (`/code/taller`): proyectos propios guardados en el navegador, copia `.json` y descarga de la página como archivo `.html`.
- Al superar un reto: felicitación y progreso guardado en el navegador (sin comprobantes ni cuentas). Los retos de centro se envían al docente solo cuando el alumno lo decide.
- Panel de retos para Placeta Junior Centros (crear con plantillas, duplicar, publicar, resultados por código de clase).
- Cabeceras de seguridad y CSP estricta en `/code`; vista previa aislada que pinta la página como datos (sin HTML).
- CI sin acciones de terceros, Dependabot y documentación de despliegue seguro (`docs/DEPLOYMENT-SECURITY.md`).
- Migración `supabase/migrations/0003_pj_retos.sql` y rutas `/api/code/*` y `/api/centros/:org/retos*`.
- Sistema de diseño único (`pj-system.css`, `pj-shell.js`) para Code y Centros.
- Auditoría DEVAI `docs/audits/2026-11-18-devai.md`, AGENTS.md, SECURITY.md, `.env.example`.
### Eliminado
- Comprobantes de entrega y su verificación (y la clave de firma asociada).
### Cambiado
- Menú del inicio: «Para educación» pasa a «Centros». Caché del service worker v25.
