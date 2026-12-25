# Placeta Junior · app Android

Primera versión en desarrollo. Kotlin y Jetpack Compose; solo dependencias AndroidX (Apache 2.0).

## Qué hace
- **Entrar**: solo por la pasarela de PlacetaID, en el navegador. El servidor de Junior no puede leer contraseñas.
- **Crear cuenta**: nombre, apellidos y fecha de nacimiento (sin DNI hasta los 16) → ¿la persona tutora tiene PlacetaID? (si no, la crea en laplaceta.org) → entra → pone la contraseña del menor y confirma. La contraseña viaja cifrada con la clave pública de PlacetaID.
- **Mis solicitudes**: el tutor ve el estado y el DIP.
- **Inicio**: actividades por asignatura; se juegan en la web.

## Qué falta para que funcione de verdad
1. En PlacetaID: fusionar Control Parental (`feat/control-parental`), aplicar la migración `20261225_placetaid_v27_parental.sql` y registrar y autorizar la integración «Placeta Junior» (callback `https://junior.laplaceta.org/api/app/callback`, DIP «Obligatorio»).
2. En PlacetaID (Vercel): `PLACETAID_V27_PARENTAL_APPS` con el `client_id` de Placeta Junior.
3. En Placeta Junior (Vercel): `PLACETAID_CLIENT_ID`, `PLACETAID_CLIENT_SECRET`, `APP_JUNIOR_SECRET` (32 caracteres o más). Sin ellas, `/api/app/*` responde `app_no_configurada`. Para las placetas, además: `PLACETAONE_URL`, `PLACETAONE_API_KEY` y `PLACETAONE_SIGNING_SECRET` (cliente API de Placeta Junior en PlacetaONE con `usuarios:gestionar`, `sesiones:crear`, `me:read` y `me:transfer`; antes, aplicar su migración 0146).
4. Visto bueno de protección de datos.
5. Términos y privacidad propios de la app (ahora enlaza los de la versión web, `web-2026-10`).
6. Firma de publicación.

Placeta Junior no guarda datos del menor: la solicitud va a PlacetaID, que la conserva y asigna el DIP al aprobarla.

## Normativa aplicada (Código interno del Grupo)
Menores de 16: solo identificación por la pasarela y alta mediante su tutor mayor de edad; se piden los datos mínimos; las
condiciones de Placeta Junior se aceptan aparte; el DIP lo asigna PlacetaID, nunca esta app.

## Compilar
`./gradlew assembleDebug` (JDK 17 y Android SDK 35). GitHub Actions lo compila en cada cambio de `android/`.
