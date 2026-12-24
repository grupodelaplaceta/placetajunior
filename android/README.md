# Placeta Junior · app Android

Primera versión en desarrollo. Kotlin y Jetpack Compose; solo dependencias AndroidX (Apache 2.0).

## Qué hace
- **Entrar**: solo por la pasarela de PlacetaID, en el navegador. La app no ve contraseñas.
- **Crear cuenta**: datos del menor → ¿la persona tutora tiene PlacetaID? (si no, la crea en laplaceta.org) → entra → confirma la vinculación.
- **Inicio**: actividades por asignatura; se juegan en la web.

## Qué falta para que funcione de verdad
1. Registrar la integración en PlacetaID (callback `https://junior.laplaceta.org/api/app/callback`, DIP «Obligatorio») y autorizarla.
2. Variables en Vercel: `PLACETAID_CLIENT_ID`, `PLACETAID_CLIENT_SECRET`, `APP_JUNIOR_SECRET` (32 caracteres o más). Sin ellas, `/api/app/*` responde `app_no_configurada`.
3. Aplicar `supabase/migrations/0007_pj_app_altas.sql`, con el visto bueno de protección de datos.
4. PlacetaID v27 todavía no tiene el Control Parental que crea la identidad Junior a partir de la solicitud. Hoy queda «pendiente».
5. Términos y privacidad propios de la app (ahora enlaza los de la versión web, `web-2026-10`).
6. Firma de publicación.

## Normativa aplicada (Código interno del Grupo)
Menores de 16: solo identificación por la pasarela y alta mediante su tutor mayor de edad; se piden los datos mínimos; las
condiciones de Placeta Junior se aceptan aparte; el DIP lo asigna PlacetaID, nunca esta app.

## Compilar
`./gradlew assembleDebug` (JDK 17 y Android SDK 35). GitHub Actions lo compila en cada cambio de `android/`.
