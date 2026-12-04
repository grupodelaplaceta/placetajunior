# Instalador oficial de Placeta Junior IO

Los instaladores (`PlacetaJuniorIO-Setup.exe`, `-Setup-Equipo.exe`) y `PlacetaJuniorIO.apk` se publican en esta carpeta.
Cada archivo debe pesar menos de 100 MB (límite de GitHub). El APK se actualiza desde Google Play gestionado.

Para publicar una versión (los equipos la instalan cuando el centro pulsa «Actualizar»):

1. En el repositorio `pjio`, ejecuta `npm run dist` y `npm run apk`. Copia aquí los instaladores, el APK, `instalador.json` e `integridad.json`.
   **Importante:** con `integridad.json` relleno, cualquier equipo con una versión que no figure queda bloqueado.
   Añade las huellas nuevas sin quitar las de versiones aún en uso y publícalas antes de instalar.
2. Edita `instalador.json`: `version` (p. ej. `2.8.0`) y `sha256` (huella del archivo).
   - Windows: `certutil -hashfile PlacetaJuniorIO-Setup.exe SHA256`
   - Linux/macOS: `sha256sum PlacetaJuniorIO-Setup.exe`
3. Ejecuta `npm test` y publica la web.

Mientras `version` o `sha256` estén vacíos, la web no envía actualizaciones.
GitHub rechaza archivos de más de 100 MB: si el instalador pesa más, hay que alojarlo en un almacén de archivos
y redirigir esta misma ruta.

## Android
`PlacetaJuniorIO.apk` y su ficha `instalador-android.json`. La web no envía actualizaciones a Android: se publican en Google Play gestionado.
