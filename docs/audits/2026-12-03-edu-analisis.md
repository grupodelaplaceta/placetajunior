# Análisis de Studio, docentes, centros, traducciones y alumnos (3-12-2026)

Revisión automática (accesibilidad básica, errores de JS, desbordes) en 12 páginas a 1280 y 390 px, más lectura del código de traducción y cuentas de alumnado.

## Resultado
- Sin errores de JavaScript, sin imágenes sin `alt`, sin campos sin etiqueta, sin desborde horizontal.
- Objetivos táctiles: ya cubiertos con `pj-tactil.css` para puntero táctil (en ratón son de 29 px, esperable).
- Traducciones manuales: ca, eu y en tienen las mismas 712 claves.
- Cuentas de alumnado: nombre cifrado en reposo, PIN solo como hash PBKDF2, límites por centro y lote, bloqueo por intentos en login.

## Corregido
- **Studio móvil:** el menú de pestañas se veía sin sesión (un `!important` anulaba `hidden`). Ahora solo aparece con sesión autorizada.
- **/api/traducir:** era público sin límites. Ahora tiene tiempo máximo de 8 s por proveedor, traduce una sola vez los textos repetidos y limita a 150 peticiones/min por IP (margen para aulas tras una misma IP).

## Pendiente (necesita decisión o pruebas con usuarios)
- Revisión editorial de las traducciones que coinciden con el español (24 ca, 6 eu, 3 en).
- Límite de traducción compartido entre instancias (requiere almacén externo).
- Probar el flujo completo de Studio con una cuenta docente real.
