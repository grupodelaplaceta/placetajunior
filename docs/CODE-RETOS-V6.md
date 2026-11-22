# Placeta Junior Code · Retos, taller libre y Centros (v6)

## Estructura
- **Placeta Junior Code** (`/code`, `/code/retos/<CÓDIGO>`, `/code/taller`): sin cuentas. KIDS (Primaria) y PRO (ESO).
- **Placeta Junior Centros** (`/edu`, `/edu/centros`, `/edu/centros/retos`): única zona con cuentas (Google). Administradores y docentes **crean retos**, los publican y ven resultados.

## Diseño unificado
`public/css/pj-system.css` + `public/js/pj-shell.js`: cabecera, pie, botones, tarjetas, pestañas y checklist idénticos al inicio en Code, Centros, Studio y administración.

## Motor (`public/code/web-engine.js`)
Más de 30 bloques en 8 familias: eventos, texto, imágenes y enlaces, estructura (caja, columnas, línea, repetir), estilo (fondo liso/degradado/puntos/rayas, color, estilo de página), acciones (mensaje, cambiar texto/color, mostrar/ocultar, animar, sonido), datos (variables, campo, casilla, sumar, poner) y control («Si…», cada N segundos). Cada bloque tiene opciones de personalización (tamaño, alineación, letra, color, animación, borde, sombra, esquinas…), las avanzadas en «Más opciones».

El motor convierte el programa en **datos** (la «salida»), nunca en HTML. Un requisito se valida en 5 niveles: usado → conectado → completo (con referencias válidas por nombre) → ejecutable → resultado, incluidos **efectos simulados** (qué pasa al pulsar un botón o cambiar un campo). Un botón suelto, o una acción que apunta a un nombre inexistente, no cuenta.

Modalidades: guiado, obligatorio, libre con objetivos, proyecto y evaluación. La misma función `evaluar()` se ejecuta en el navegador y en el servidor.

## Vista previa y seguridad
`/code/vista.html` recibe la salida por `postMessage` y construye el DOM con `textContent`; corre en un `iframe sandbox="allow-scripts"` (sin `allow-same-origin`). `/code` lleva CSP estricta (sin estilos ni scripts en línea).

## Sin comprobantes
Al superar un reto el alumno recibe una felicitación y su progreso se guarda **solo en su navegador** (`pj-code-logros`, `pj-code-prog-*`, `pj-code-proyectos`). Los retos oficiales no envían nada al servidor. Los retos publicados por un centro se envían al docente solo cuando el alumno pulsa «Enviar a mi profe»: se guarda un identificador aleatorio, el programa, el resultado y, si el docente lo pide, un código de clase (nunca nombre ni correo; sin IP ni agente de usuario).

## Taller libre
`/code/taller`: proyectos propios sin requisitos, guardados en el navegador (hasta 40), duplicar, borrar, copia `.json` y descarga de la página como `.html` que funciona sin conexión.

## Base de datos (`supabase/migrations/0003_pj_retos.sql`)
`pj_activities`, `pj_activity_requirements`, `pj_activity_publications`, `pj_activity_attempts`, `pj_activity_submissions`, `pj_activity_results` (+ vistas `pj_centers` y `pj_center_users` sobre las tablas existentes y `pj_purgar_entregas`). Reversión: `docs/DATABASE-ROLLBACK-0003.md`. Despliegue seguro: `docs/DEPLOYMENT-SECURITY.md`.

## API (función `api/centros.js`)
Públicas: `GET /api/code/retos/:codigo`, `POST /api/code/retos/:codigo/entregas` (solo retos de centro). Centros: `GET|POST /api/centros/:org/retos`, `POST .../retos/:id/publicar`, `GET .../retos/:id/resultados`.
Retos oficiales: `WEB-001`…`WEB-005` (KIDS) y `WEB-101`…`WEB-106` (PRO) en `public/code/retos-base.js`.
