# Auditoría DEVAI - Revisión 2 - 2026-11-21

Proyecto: Placeta Junior (v6, rama `devai`) · Nivel: **2 (asumido; pendiente de confirmar, DEV-014)** · Manual 2.0 · Skill 0.1.0
Sustituye el veredicto de `2026-11-18-devai.md`. Alcance: cambios v7 (motor ampliado, taller libre, sin comprobantes, CSP en `/code`, CI) y cierre de hallazgos anteriores.
Evidencia ejecutada: `npm test` (137/137), `npm audit --audit-level=high` (0 vulnerabilidades), `check-secrets.sh` (sin coincidencias), `check-structure.sh` (1 falso positivo, ver abajo), `check-legacy.sh` sobre el código nuevo (0 hallazgos), pruebas en navegador (Chromium) con cabeceras CSP emulando `vercel.json`: editor, vista previa aislada, felicitación, taller, exportación y panel de centros sin errores de consola.

## Veredicto: LISTO PARA APROBACIÓN HUMANA (con condiciones previas a publicar)
No hay hallazgos Críticos ni Altos abiertos en el código. **No es una autorización de publicación**: la publicación la aprueba una persona, y antes deben cumplirse las condiciones C1-C5.

### Condiciones previas a publicar (acciones humanas)
- **C1** Regla de rate limit en el borde para `/api/code/*` (DEV-001; ver `docs/DEPLOYMENT-SECURITY.md`).
- **C2** Programar la purga de entregas y confirmar el plazo de conservación (DEV-004).
- **C3** Aprobar o rechazar las excepciones EXC-001 y EXC-002 (`docs/exceptions/`).
- **C4** Confirmar el nivel DEVAI y completar responsables, DIP y contacto de seguridad (DEV-009/010/014).
- **C5** Revisión humana de autenticación, RLS y permisos por rol (DEV-013) y ejecutar la migración 0003 en un entorno de pruebas.

## Estado de hallazgos
| ID | Gravedad | Art. | Estado | Evidencia |
|---|---|---|---|---|
| DEV-001 | Alta | 13, 19 | **Mitigado en código; falta regla en el borde (C1)** | Tope de 400 intentos nuevos por reto y hora y 60 entregas por intento (`lib/code/handlers.js`); pruebas `retos-api.test.cjs` (429). Los retos oficiales y el taller ya no usan el servidor. |
| DEV-002 | Media | 17 | **Cerrado para `/code`**; portada `/` en EXC-002 | `vercel.json`: CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy` en `/code(/.*)?`; verificado en navegador con las mismas cabeceras. Cabeceras reales no verificadas. |
| DEV-003 | Media | 20, 21 | **Cerrado** | Se eliminaron comprobantes y firma HMAC (`lib/code/comprobante.js` ya no firma; migración sin `firma`). |
| DEV-004 | Media | 26 | **Parcial (C2)** | Menos datos: lo oficial y el taller son locales. Avisos de datos personales en la UI; purga y plazo pendientes. |
| DEV-005 | Media | 13 | **Excepción EXC-001 (pendiente de aprobar)** | Código anterior a v6. |
| DEV-006 | Media | 23, 24 | **Parcial** | `.github/workflows/ci.yml` (sin acciones de terceros, permisos de solo lectura) y `dependabot.yml`. Falta activar secret scanning/CodeQL/protección de rama y CODEOWNERS (requiere usuarios reales). |
| DEV-007 | Media | 10, 23 | **Cerrado** | `package-lock.json`. `check-structure.sh` lo marca fallo porque exige a la vez `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` y `bun.lockb` (falso positivo del script). |
| DEV-008 | Media | 57 | **Cerrado (revisión humana pendiente)** | Prueba desfasada alineada con los valores por defecto; 137/137. |
| DEV-009/010/014 | Media/Baja | 6, 38, 49 | **Parcial (C4)** | AGENTS.md, SECURITY.md y README creados con `PENDIENTE` donde faltan datos que no se inventan. |
| DEV-011/012/016 | Baja | 21, 22, 53 | **Cerrado** | CHANGELOG, release notes, `.env.example`, `.gitignore`, plan de reversión. |
| DEV-013 | Baja | 35, 54, 55 | **Parcial (C5)** | Commits en `devai`; falta PR con revisión humana e indicación de uso de IA (plantilla creada). |
| DEV-015 | Baja | 12, 43 | **Cerrado en código nuevo** | Cabecera sin `insertAdjacentHTML`; vista previa con `textContent`; heredado pendiente de revisión humana. |
| DEV-017 | Baja | 24 | Abierto | `public/devai.html` y `tests/devai.test.cjs` sin revisar contra el Manual 2.0. |

## Controles verificados en esta revisión
- La página generada se construye como **datos** y se pinta con `textContent`; colores y estilos solo admiten valores validados o listas cerradas (prueba específica).
- Sandbox del iframe sin `allow-same-origin`; el mensaje se acepta solo del marco padre.
- Validación en servidor con lista blanca de campos y de bloques; el cliente nunca decide el resultado.
- Las exportaciones escapan `<` en los datos y el texto del alumno solo se inserta con `textContent`.
- Almacenamiento local (`pj-code-*`): solo progreso y proyectos del propio alumno, sin datos personales; documentado en README.

## No verificado
Cabeceras reales en producción · políticas RLS contra una base real · historial de git · WCAG 2.2 AA (sin herramienta automática ni lector de pantalla) · rendimiento · pantallas heredadas de Education (solo cambian cabecera y pie) · simulación de temporizadores en tiempo real (el motor simula una activación).

## Deuda técnica
- **TECH-002** Los retos oficiales no guardan estadísticas (decisión de privacidad). Baja.
- **TECH-003** Retirar CSS heredado (`edu-ui.css`, `pj-visual-2026.css`) de las pantallas antiguas de Education. Baja.
- **TECH-004** Pruebas de RLS por rol contra Supabase de pruebas. Media.
- **TECH-005** Accesibilidad: auditoría automática y con lector de pantalla del editor de bloques. Media.
- **TECH-006** Alternativa por teclado al arrastrar y soltar más allá de los botones de mover. Baja.
