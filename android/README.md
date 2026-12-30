# Placeta Junior · app Android

Primera versión en desarrollo. Kotlin y Jetpack Compose; solo dependencias AndroidX (Apache 2.0).

## Qué hace
- **Entrar**: solo por la pasarela de PlacetaID, dentro de la app. El servidor de Junior no puede leer contraseñas.
- **Crear cuenta**: nombre, apellidos y fecha de nacimiento (sin DNI hasta los 16) → la persona tutora entra con PlacetaID → pone la contraseña y confirma. El alta es inmediata y la contraseña viaja cifrada.
- **Varios hijos**: se dan de alta seguidos (máximo 6, lo controla PlacetaID). La sesión del tutor no se guarda al cerrar la app.
- **Mi familia**: nombres y DIP. El control parental está en PlacetaID, sección «Familia».
- **Placetas**: saldo, amigos y envíos entre cuentas Junior, con las normas de PlacetaONE.
- **Avisos**: dentro de la app, al llegar placetas o aprobarse un amigo. No hay notificaciones push.
- **Primera vez**: se pregunta el idioma. La configuración por pasos (idioma, letras, animal) está en «Yo» y en la entrada.
- **Dispositivo compartido**: un perfil por hermano (hasta 6) con su animal, letras e idioma; el tutor elige las letras al añadirlo. El dispositivo guarda el nombre de pila y un identificador opaco, nunca el DIP. Al cambiar de jugador se cierra la sesión: las placetas piden la contraseña de cada uno.
- **Idioma y letras**: castellano, catalán, euskera e inglés; mayúsculas o minúsculas. Los textos fijos están en `Textos.kt` (la clave es el texto en castellano) y la app pasa el ajuste a las actividades web.
- **Inicio**: actividades por asignatura, cada una con su edad.
- **Todo dentro de la app** (26.12.7): el reproductor con todos los tipos de actividad, las actividades preparadas, los niveles de Code y la Biblioteca se empaquetan de `public/` al compilar (`tools/web-app.mjs`) y funcionan sin conexión. El visor pide su dirección de siempre y responde la app (`Integrada.kt`). A la red solo salen el catálogo del servidor, los premios, las cuentas y los textos legales. Un cambio en esas páginas llega a la app con la siguiente versión.

## Qué falta para que funcione de verdad
1. En PlacetaID: fusionar Control Parental (`feat/control-parental`), aplicar la migración `20261225_placetaid_v27_parental.sql` y registrar y autorizar la integración «Placeta Junior» (callback `https://junior.laplaceta.org/api/app/callback`, DIP «Obligatorio»).
2. En PlacetaID (Vercel): `PLACETAID_V27_PARENTAL_APPS` con el `client_id` de Placeta Junior.
3. En Placeta Junior (Vercel): `PLACETAID_CLIENT_ID`, `PLACETAID_CLIENT_SECRET`, `APP_JUNIOR_SECRET` (32 caracteres o más). Sin ellas, `/api/app/*` responde `app_no_configurada`. Para las placetas, además: `PLACETAONE_URL`, `PLACETAONE_API_KEY` y `PLACETAONE_SIGNING_SECRET` (cliente API de Placeta Junior en PlacetaONE con `usuarios:gestionar`, `sesiones:crear`, `me:read` y `me:transfer`; antes, aplicar su migración 0146).
4. Visto bueno de protección de datos.
5. Términos y privacidad propios de la app (ahora enlaza los de la versión web, `web-2026-10`).
6. Firma de publicación.

Placeta Junior no guarda datos del menor: el alta va a PlacetaID, que la conserva y asigna el DIP al momento.

## Normativa aplicada (Código interno del Grupo)
Menores de 16: solo identificación por la pasarela y alta mediante su tutor mayor de edad; se piden los datos mínimos; las
condiciones de Placeta Junior se aceptan aparte; el DIP lo asigna PlacetaID, nunca esta app.

## Compilar
`./gradlew assembleDebug` (JDK 17 y Android SDK 35). GitHub Actions lo compila en cada cambio de `android/`.

## Activar en producción

Lo ejecuta una persona administradora, en su ordenador (Node 18 o posterior):

```sh
npx vercel@latest login
node tools/activar-app.mjs
```

Pide la clave de servicio de Supabase. Registra «Placeta Junior» en PlacetaID (DIP obligatorio, cuentas de menores admitidas), crea los dos clientes API de PlacetaONE y guarda las variables en Vercel sin mostrar ninguna clave. Se puede repetir para renovarlas. Después hay que volver a desplegar `placetaid-web-2027` y `placetajunior`.
