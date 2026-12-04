# Instalador oficial de Placeta Junior IO

Para publicar una versión (los equipos la instalan cuando el centro pulsa «Actualizar»):

1. En el repositorio `pjio`, crea una etiqueta `vX.Y.Z`: GitHub Actions compila el instalador y lo publica en Releases
   (la ruta `/descargas/PlacetaJuniorIO-Setup.exe` redirige allí). Copia aquí el `instalador.json` y el `integridad.json` que genera.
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
Reservado: `PlacetaJuniorIO.apk` y su ficha `instalador-android.json`. La web todavía no envía actualizaciones a Android.
