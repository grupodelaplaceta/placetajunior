# Placeta Junior Code · Retos sin cuentas (v6)

## Estructura
- **Placeta Junior Code** (`/code`, `/code/retos/<CÓDIGO>`): sin cuentas. KIDS (Primaria) y PRO (ESO). Editor de bloques web, requisitos en directo, entrega anónima con comprobante.
- **Placeta Junior Centros** (`/edu`, `/edu/centros`, `/edu/centros/retos`): única zona con cuentas (Google). Administradores y docentes crean retos, publican, ven resultados y verifican comprobantes.

## Diseño unificado
`public/css/pj-system.css` + `public/js/pj-shell.js`: cabecera, pie, botones, tarjetas, pestañas y checklist idénticos al inicio. Todas las pantallas de Code y Centros los usan. `pj-unificado.css` neutraliza reglas heredadas de las pantallas antiguas.

## Motor de requisitos (`public/code/web-engine.js`)
Se ejecuta en el navegador (comprobación en directo) y en el servidor (recomprobación al entregar). Un requisito se valida en 5 niveles: usado → conectado a «Al abrir la página» → parámetros completos → ejecutable → resultado esperado. Un «Botón» suelto no cuenta. Tipos: `bloque`, `resultado` (fondo, texto visible, nº de elementos, botón que responde, contraste legible) y `orden`.

Modalidades: guiado (pasos), obligatorio (paleta restringida + bloques obligatorios), libre con objetivos, proyecto (mínimo de bloques) y evaluación (resultado oculto hasta entregar, intentos limitados).

## Entregas sin identidad
Cada intento tiene un id aleatorio de 6 caracteres. El servidor guarda programa, huella y resultado; **no** guarda nombre, correo, IP ni agente de usuario. Comprobante: `PJ-<RETO>-<INTENTO>-<FIRMA>` (HMAC). Si el docente lo pide, el alumno escribe un código de clase que reparte el propio docente (se rechazan correos y teléfonos).

## Base de datos (`supabase/migrations/0003_pj_retos.sql`)
`pj_activities`, `pj_activity_requirements`, `pj_activity_publications`, `pj_activity_attempts`, `pj_activity_submissions`, `pj_activity_results`. `pj_centers` y `pj_center_users` son vistas sobre `PJ27_organizaciones` y `PJ27_miembros` (no se duplican centros). `pj_purgar_entregas(dias)` borra entregas antiguas. Ejecutar tras `setup_backend_completo.sql`.

## API (misma función `api/centros.js`, límite de funciones de Vercel)
Públicas: `GET /api/code/retos/:codigo`, `POST /api/code/retos/:codigo/entregas`.
Centros: `GET|POST /api/centros/:org/retos`, `POST .../retos/:id/publicar`, `GET .../retos/:id/resultados`, `GET .../retos/verificar`.
Retos oficiales (WEB-001…WEB-103) viven en `public/code/retos-base.js`; funcionan aunque no haya base de datos.
