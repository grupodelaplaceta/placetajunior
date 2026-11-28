# Instalador oficial de Placeta Junior IO

Para publicar una versión (los equipos la instalan cuando el centro pulsa «Actualizar»):

1. Copia aquí el instalador **firmado** con este nombre exacto: `PlacetaJuniorIO-Setup.exe`.
2. Edita `instalador.json`: `version` (p. ej. `2.8.0`) y `sha256` (huella del archivo).
   - Windows: `certutil -hashfile PlacetaJuniorIO-Setup.exe SHA256`
   - Linux/macOS: `sha256sum PlacetaJuniorIO-Setup.exe`
3. Ejecuta `npm test` y publica la web.

Mientras `version` o `sha256` estén vacíos, la web no envía actualizaciones.
GitHub rechaza archivos de más de 100 MB: si el instalador pesa más, hay que alojarlo en un almacén de archivos
y redirigir esta misma ruta.

## Android
Reservado: `PlacetaJuniorIO.apk` y su ficha `instalador-android.json`. La web todavía no envía actualizaciones a Android.
