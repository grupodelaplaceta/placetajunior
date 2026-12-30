# Placeta Junior — Web pública oficial (junior.laplaceta.org)

Web pública de la **Academia Placeta Junior**: el espacio educativo interactivo de La Placeta.
Misma identidad visual que la app móvil, con actividades educativas gratuitas, Retos de Candela
y acceso a la Academia.

## Stack
- Web estática (HTML/CSS/JS) — sin framework
- `public/index.html`: interfaz completa (inicio, actividades, juegos de Infantil, familias, info). Los juegos de Infantil viven dentro del propio HTML (sin servidor).
- `api/pagina.js`: sirve las direcciones limpias con sus metadatos. Al añadir un juego, añádelo al final de `public/js/juegos-ids.js` y de `lib/seo/paginas.json`.
- `public/jugar.html`: aloja el reproductor original de actividades del servidor (se abre en un iframe desde `/actividad/<id>`).
- Consume la **API oficial** de admin-placeta (RSP): `https://admin-placeta.vercel.app/api/junior/...`
- Desplegada en Vercel → `junior.laplaceta.org`

## Endpoints usados
- `GET /api/junior/retos` — Retos de Candela (semanales)
- `GET /api/junior/actividades` — Actividades aprobadas (públicas)
- `GET /api/junior/academy/precios` — Catálogo de precios con IVA (Capitalia lo abona)
- `GET /api/junior/puntos/canje` — Tabla de canje de Puntos Verdes
- `POST /api/junior/academy/evaluar` — Evaluar respuestas (puntos verdes/rojos + placetas)

## Actividades de Nadal y premios
`public/nadal/` y `public/js/nadal/`; API en `lib/premios/`. Antes de publicar, ejecutar en Supabase `supabase/migrations/0006_pj_premios.sql`. El reparto empieza cerrado: se activa y se fijan las unidades en `/edu/contenidos` → «Premios Nadal»: contador grande de lo que queda por adorno, botones −10 −5 −1 +1 +5 +10, «Fijar lo que queda» (nunca por debajo de lo ya repartido o reservado) y actualización automática cada 8 s. Al servidor solo se envía un identificador aleatorio del dispositivo, guardado como huella.

## Despliegue
El proyecto está conectado al repo `grupodelaplaceta/placetajunior`. En Vercel:
- Framework: `Other` / `Static`
- Build: ninguno
- Output: `/`

## Identidad visual

## Estadísticas de la plataforma

Placeta Junior usa métricas internas de primera parte para mejorar el servicio y
acompañar el aprendizaje. Se analizan, cuando están disponibles, las actividades
consultadas o iniciadas, finalización, respuestas correctas e incorrectas,
puntos verdes y rojos, etapa educativa, tiempo aproximado de sesión y errores
técnicos. Los resultados identificados por DIP se usan además para progreso,
recompensas y diplomas.

No se usan redes publicitarias, perfiles para publicidad, venta de datos ni
analítica de terceros. La política de privacidad explica las finalidades, la
conservación y los derechos aplicables.
Colores oficiales PJ (P-J-U-N-I-O-R):
- P negro `#000000`, J rojo `#FF3333`, U naranja `#FF6600`, N amarillo `#D6CE52`,
  I verde `#336E45`, O azul `#3A00E1`, R púrpura `#4E3B70`
- Tipografías: Handly Casual (títulos) + Outfit (texto)

## Backend en Vercel (centros y educación)
Todo el backend vive en este mismo proyecto. Dos funciones de Vercel (`api/centros.js` y `api/educacion.js`); el enrutado de `vercel.json` reparte cada ruta a su función.

Seguimiento del panel de centros (solo administración del centro): `GET /api/centros/:org/seguimiento` (progreso seudónimo por IdAlum, solo si el centro permite el envío, dentro del plazo de conservación, y documentos aplicables) y `POST /api/centros/:org/progresos/:idAlum/borrar` (queda auditado).

Subrutas:
- `/centros`: alta de centro con cuenta de Google. `/centros/panel`: panel del centro. La revisión de solicitudes se hace en el panel externo RSP de La Placeta (no está en esta web).
- `/educacion/`: información para centros y acceso al portal global de administración en `/educacion/administracion/`. Este portal está protegido por el inicio de sesión de Placeta Junior Education.
- El portal global puede bloquear un dispositivo de forma reversible o suspender un centro hasta una fecha o indefinidamente. Ambos bloqueos requieren motivo, se registran en la auditoría y se muestran al equipo afectado; las suspensiones temporales vencen automáticamente.
- La app Placeta Junior IO usa `/api/dispositivo/*` para vincularse, sincronizar su política y comprobar si sigue autorizada.

Variables de entorno (Vercel → Settings → Environment Variables, Production y Preview):
- `GOOGLE_CLIENT_ID`: ID de cliente de Google (Google Auth Platform → Clientes). No es secreto. No hace falta secreto de cliente.
- `SUPABASE_URL` y `SUPABASE_SECRET_KEY`: base de datos. Solo servidor.
- `ADMIN_USER`: correo (o correos separados por comas) de la cuenta de Google que administra los contenidos en `/edu/contenidos`. Sin ella, nadie puede entrar al panel.
- Miniaturas: Studio y DEVAI envían `miniaturas` (`{ es, ca, en, eu }`, data URL WebP de 960×540, máx. 400 KB) junto a la actividad; RSP debe guardarlas y usarlas como portada por idioma tras la revisión.
- `TRADUCTOR_URL` y `TRADUCTOR_CLAVE` (opcionales): servidor de traducción compatible con LibreTranslate. Sin ellas se usa MyMemory; `TRADUCTOR_EMAIL` (opcional) amplía su cupo diario.
- `PJ27_CLAVE_CIFRADO`: 32 bytes en base64 (`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`). Cifra los secretos de los dispositivos y firma la sesión de administración. Si cambia, los dispositivos vinculados dejan de funcionar: guárdala en un gestor seguro.
- `PJ_ADMIN_USUARIO` (opcional, por defecto `admin`) y `PJ_ADMIN_CLAVE`: la clave inicial del administrador. Se usa solo la primera vez, cuando la base de datos todavía no tiene administrador; después se guarda cifrada con scrypt. Cambiar la clave después requiere actualizar la fila `PJ27_estado` (campo `admin`).

Base de datos (Supabase → SQL Editor, en orden):
1. Ejecuta `supabase/setup_backend_completo.sql`: crea las tablas de Centros y Education, RLS, permisos y la RPC de aprobación. Incluye la tabla `PJ27_estado` de la migración 0002.
2. Sustituye el correo de ejemplo de la última instrucción comentada del SQL por el correo autorizado del primer revisor y ejecútala.

Pruebas: `npm test` (lógica de validación, políticas, cifrado, firma, sesiones, verificación de tokens de Google, despacho de las dos funciones).

Límites conocidos:
- El estado de educación es un único documento. Vale para el volumen actual; si crece mucho (miles de dispositivos con historial de aceptaciones), conviene pasar cada colección a su propia tabla.
- El inicio de sesión real con Google y el flujo completo contra Supabase deben comprobarse en el despliegue: en este entorno no hay acceso a Google ni a la base de datos.


## Code y Centros (v6)
Primaria sigue un camino por niveles (`public/code/camino-niveles.js`). Retos con requisitos comprobables, entregas anónimas y diseño unificado: ver `docs/CODE-RETOS-V6.md`. Ejecutar `supabase/migrations/0003_pj_retos.sql` para activar los retos de centro.


## Nivel DEVAI, responsables y seguridad
- Nivel de cumplimiento: **PENDIENTE de confirmar** (se asume Nivel 2). Manual DEVAI 2.0. Estado: activo.
- Política de seguridad y contacto: ver `SECURITY.md`. Auditoría vigente: `docs/audits/2026-11-18-devai.md`.

| Tecnico | Identificacion DIP | Rol |
|---|---|---|
| PENDIENTE | PENDIENTE | Responsable tecnico |
| PENDIENTE | PENDIENTE | Responsable de seguridad |

## Variables de entorno (solo nombres)
Ver `.env.example`. Comandos disponibles hoy: `npm test` (no hay lint, typecheck ni build definidos).

## Privacidad de Code
Los retos oficiales y el taller libre no envían nada al servidor: el progreso y los proyectos se guardan solo en el navegador del alumno. Los retos de un centro guardan, cuando el alumno decide enviarlos, un identificador aleatorio, el programa y el resultado; sin nombre, correo, IP ni agente de usuario. El programa puede contener texto libre: indicar al alumnado que no escriba datos personales. Conservación: programar `pj_purgar_entregas(365)` (pendiente de confirmar el plazo).

## Cuentas del alumnado, actualizaciones y rutas de las aplicaciones
Las cuentas se crean en el panel del centro (nombre o alias cifrado con `PJ27_CLAVE_CIFRADO`, PIN opcional con PBKDF2; sin correos). **Recogen datos de menores: antes de publicar necesitan la aprobación de la persona delegada de protección de datos y actualizar la política de privacidad.**

API de dispositivo (token del equipo):

| Ruta | Uso |
|---|---|
| `GET /api/dispositivo/alumnos` | Descarga las cuentas del centro |
| `GET /api/dispositivo/actualizacion` | Orden pendiente (versión, ruta, sha256) y cada cuánto consultar |
| `POST /api/dispositivo/actualizacion` | Estado: recibida, descargando, instalando, instalada, sin_novedades, error |

La aplicación debe comprobar el sha256 y la firma antes de instalar. Instalador: `public/descargas/` (ver su `LEEME.md`).

| Aplicación | Actividades | Juegos | Code |
|---|---|---|---|
| Windows | `/app/windows/actividades[/id]` | `/app/windows/juegos` | `/app/windows/code[/reto]` |
| Android | `/app/android/actividades[/id]` | `/app/android/juegos` | `/app/android/code[/reto]` |

Contacto: junior@laplaceta.org (urgencias: junta@laplaceta.org).

## Traducción automática
`public/js/pj-autotraduccion.js` traduce en pantalla las actividades sin traducción revisada usando la API `Translator` del navegador (Chrome reciente; se ejecuta en el dispositivo). Guarda la caché en `localStorage` (`pj-trad-<idioma>`). No traduce pantallas con respuestas escritas ni juegos de letras. Si el navegador no tiene traductor, muestra la actividad en castellano con un aviso.

## Administración de contenidos

Ajustes de contenido: antes de desplegar, ejecutar en Supabase `supabase/migrations/0007_pj_contenido_rendimiento.sql`. Los listados no deben seleccionar la columna `miniaturas`.

`/edu/contenidos` permite a la cuenta de `ADMIN_USER` (inicio de sesión con Google) editar las actividades ya publicadas: títulos y descripciones por idioma, asignatura, edad y miniatura (con el editor de miniaturas del estudio), y eliminarlas o recuperarlas. Los ajustes se guardan en `pj_contenido_ajustes` (migración `supabase/migrations/0004_pj_contenido_ajustes.sql`) y la web los aplica al cargar el catálogo (`public/js/pj-contenido.js`). En la pestaña «Aprobar centros», las mismas cuentas aprueban o rechazan las solicitudes de centros. Una actividad eliminada desaparece del catálogo; si se abre por enlace o desde el historial muestra «Actividad eliminada» con una portada gris.

Para crear o actualizar la base de datos de una vez, sin borrar nada, ejecuta `supabase/actualizar_todo.sql` en el editor SQL de Supabase. Se puede repetir sin riesgo.

## Placeta Junior IO (programa para escuelas)

El programa instalable vive en el repositorio `grupodelaplaceta/pjio` y usa la API `/api/dispositivo/*`. Desde el panel del centro se configura (`config.io`), se renombran los equipos, se ordenan actualizaciones y se puede activar que las presentaciones del alumnado se guarden en el centro (requiere la migración `supabase/migrations/0005_pj_io_trabajos.sql`). Antes de publicar una versión del programa hay que añadir su huella a `public/descargas/integridad.json`.

## Biblioteca de cuadernillos

`/biblioteca`: actividades que amplían los cuadernillos en papel, sin PDF. Se definen en `public/js/pj-biblioteca.js` (cuadernillos, colores y actividades); cuando un cuadernillo esté a la venta, se añade su ASIN en `ASIN`. Los tipos de lógica están en `public/js/actividades/logica.js`.

Los cuadernos BotXifra (Cervell On, Turbo y Pro) enlazan diez actividades preparadas cada uno, una por tema (tipo `preparada` en `pj-biblioteca.js`).

## Tipos de actividad de Lengua

`letras`, `silabas`, `frases` y `lectura` (`public/js/actividades/lengua.js`). Para añadir palabras, frases o cuentos, edita `public/js/lengua-datos.js`.

Vigilante de la base de datos: `docs/VIGILANTE.md`.
