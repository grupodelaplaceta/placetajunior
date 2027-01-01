# Changelog
Formato Keep a Changelog; versionado semantico.

## 2027-01-01 · Año del copyright

- El pie de la web, el menú, las fichas imprimibles y sus traducciones dicen © 2027. Sube la versión de la caché (`public/sw.js`) para que se vea al momento.

## 2026-12-31 · App 26.12.8: estrellas, puntos y placetas

- Estrellas de cada actividad guardadas por perfil en el dispositivo y, con cuenta, también en el servidor (`supabase/migrations/0008_pj_puntos.sql`).
- Los puntos verdes y rojos se acumulan y se cambian por placetas en «Tus placetas»: 10 del mismo color = 1 Pz. Pide sesión, cuenta el mejor resultado de cada actividad y no paga dos veces.
- Si el banco no responde, no hay fondos o el menor aún no tiene cuenta, el resultado queda apuntado y se cobra más tarde.
- La cuenta del banco la abre Placeta Junior al dar el alta o al entrar el menor, con los datos que firma PlacetaID, que ya no necesita clave del banco para eso.
- Requiere en Vercel `PLACETAONE_URL`, `PLACETAONE_API_KEY` y `PLACETAONE_SIGNING_SECRET`, y una clave del banco con `junior:tienda`.

## 2026-12-30 · App 26.12.7: todo dentro de la app

- El reproductor con todos los tipos de actividad, las 30 actividades preparadas, los niveles de Code y la Biblioteca van empaquetados en la app y se juegan sin conexión (`tools/web-app.mjs`, `Integrada.kt`). Antes se abrían en la web.
- Pantalla propia de Code: los 7 mundos con su edad, los niveles superados, un botón para seguir y los retos de Secundaria.
- Sin conexión, el inicio enseña lo que va dentro; el resto se suma al volver la red.
- Barra superior más baja (62 en vez de 100 en el inicio y 54 en vez de 76 en el resto); las actividades y Code ya no llevan dos barras seguidas.
- Tableta: carteles, portadas, botones y ejercicios con una anchura cómoda y centrados, y las puertas de Infantil y Code juntas.
- Móvil en horizontal: el menú pasa a un lado, las barras y carteles bajan de altura y los niveles de Code caben enteros, con «¡Probar!» a la vista. Nada queda debajo de la cámara. Las respuestas de los tests se ven todas a la vez y las instrucciones de Infantil caben enteras.
- Edades: los juegos de Infantil muestran la suya en la app y en la web, y ninguna actividad se queda sin clasificar (6-12 si no la trae).

## 2026-12-30 · App 26.12.6: Code y los cuadernos BotXifra

- La portada de Primaria tiene una puerta a Code, y cada nivel sale en el catálogo con su portada (`/data/niveles-code.json`, que genera `tools/catalogo-preparadas.cjs`).
- Dentro de la app, Candela lee en voz alta con la voz del móvil (`placetajunior://decir`): el visor web de Android no tiene la suya.
- La Biblioteca suma los tres cuadernos BotXifra y dice cuáles están ya a la venta.

## 2026-12-30 · Code, rehecho para Primaria

Motivo: en un colegio, el alumnado de 1.º a 4.º no entendía qué tenía que hacer.

- Un solo camino con 7 mundos y 22 niveles, más «Crea lo que quieras». Cada mundo enseña una idea y la presenta con una muestra animada.
- Pantalla de juego nueva (`camino.js`): una petición corta que se puede escuchar, bloques grandes con dibujo, sin arrastrar y sin bloques dentro de bloques. Si falla, dice por qué y hay ayuda.
- `WEB-001` a `WEB-007` conservan su código, con retos nuevos y más sencillos. `WEB-101` a `WEB-115` no cambian.
- Cada nivel es una actividad del catálogo, con portada y en cuatro idiomas. Las misiones de Candela 1 a 3 pasan al camino.
- Las páginas usan los dibujos de los cuadernillos (62, 13 de ellos nuevos) en lugar de iconos.
- Editor de Secundaria y de los centros: «Al abrir la página» se pone solo, un bloque que se toca cae en su sitio, una sola indicación por misión y botón para escucharla. Arreglados los iconos que no se veían y la guía en catalán, euskera e inglés.
- En la app de Android, los niveles ocupan toda la pantalla: el visor web decía que medía cero de alto y el tablero no se veía.
- Tablero de Candela del reproductor: «Probar» siempre a la vista y menos botones.

## 2026-12-30 · Actividades de los cuadernos BotXifra

- Cuatro tipos de ejercicio nuevos en `juegos-lc.js` y en el Studio: `bx_bucle` (repetir hasta la meta), `bx_binario` (bombillas), `bx_cifra` (mensaje con clave) y `bx_puertas` (puertas lógicas).
- 18 actividades preparadas nuevas (30 en total), en castellano, catalán, euskera e inglés, para cubrir los diez temas en los tres ciclos. Las 12 anteriores no cambian.
- Categoría «Pensamiento computacional» (BOTXIFRA en catalán) en las actividades preparadas.
- Biblioteca: los cuadernos Cervell On, Turbo y Pro, con diez actividades enlazadas cada uno, y sus páginas para buscadores.
- Biblioteca: botón de compra en Amazon para Cervell On, Cervell Turbo y los cuadernos de lógica de 3 y 4 años.

## 2026-12-29 · App 26.12.5: eliminar la cuenta

- Página pública `/eliminar-cuenta` con los pasos que ya recoge la política de privacidad.
- La app (26.12.5, 261208) enlaza esa página desde «Yo» y «Mi familia», como exige Google Play.
- Si Android cierra el visor web por falta de memoria, la app vuelve atrás en lugar de cerrarse.

## 2026-12-28 · App 26.12.4: premio de 50 Pz

- Las actividades preparadas premian con 50 Pz.
- La app (26.12.4, 261207) pide el premio de todas las actividades, también de las que se juegan en la web dentro de la app, y reintenta si falla la conexión. El importe lo pone el servidor.
- En esas actividades ya no se ofrece guardar con DIP, porque el servidor del catálogo no las conoce.

## 2026-12-28 · App 26.12.3

- La app Android (26.12.3, 261206) muestra las actividades preparadas y las abre en la web.

## 2026-12-28 · Actividades preparadas y unificación de ejercicios

- 12 actividades nuevas en el catálogo (`public/js/pj-junior.js`, ids `pja-…`), en castellano, catalán, euskera e inglés, con miniaturas propias (`tools/miniaturas-preparadas.py`).
- Los tipos antiguos (arrastrar, detective, número misterioso, escape room, completar y clasificar) se juegan con los ejercicios autocorregibles nuevos, sin cambiar los datos publicados.
- Los tipos nuevos se pueden crear en el Studio.
- El botón del reproductor dice «Saltar» mientras el ejercicio está sin responder.

## 2026-12-28 · Demos más visuales

- Robot: ahora es Candela, mira hacia donde va y camina paso a paso; cada dirección tiene color, flecha y palabra, en las órdenes y en los lados del tablero.
- Noticias, anuncios, opiniones, chats, contraseñas y páginas web dibujados como tarjetas.
- Archivos y carpetas con símbolos, colores, extensión destacada y carpetas dibujadas; destinos con color y símbolo.
- Botones y márgenes unificados; «Escuchar» pasa a ser un botón redondo junto a la guía.

## 2026-12-28 · Ejercicios guiados y segunda tanda en /demos

- Guía por tipo de ejercicio en cuatro idiomas, con mano animada, fichas en movimiento y celebración; respeta «reducir movimiento».
- Paso automático al siguiente ejercicio (2 s tras acertar, algo más tras ver la solución).
- Pictogramas en frases y palabras, y botón para escuchar con la voz del dispositivo (se oculta si no hay voz en ese idioma).
- 30 actividades de prueba nuevas (T4–T6 y B1–B27) en castellano, catalán, euskera e inglés, con los tipos de `juegos-lc.js`.

## 2026-12-28 · Ejercicios de texto (primera tanda) y /demos

- Nuevo `public/js/actividades/correccion.js`: dos intentos, solución explicada, punto verde o rojo y «casi» (tilde o tecla vecina) sin penalizar salvo en ejercicios de ortografía. Estrellas: 1 por terminar, 2 con el 60 % a la primera, 3 con el 85 %.
- Actividades nuevas: letra perdida, puntúa la frase y escribe lo que ves.
- Mejoras: cazar el error y completar palabra ahora corrigen y puntúan; construir frase admite palabras repetidas, quitarlas y varios órdenes; relacionar escribiendo aplica el «casi»; clasificar palabras con tiempo opcional orientativo; balanza con incógnita.
- Sopa de letras, ahorcado y anagrama conservan ñ y ç; el anagrama trata l·l como una ficha.
- `/demos`: página de pruebas en castellano, catalán, euskera e inglés, sin enlazar desde la web y con `noindex`.

## 2026-12-28 · Modo claro y miniaturas

- La web se ve siempre en claro, sin modo oscuro.
- Las miniaturas de las tarjetas se ven enteras (16:9), también en el móvil.
- Miniaturas de Code con el estilo de los cuadernillos.

## 2026-12-28 · Roseta de carga

- La roseta gira en la primera carga, al abrir Code o Centros, al abrir actividades y en cualquier cambio de página que tarde.

## 2026-12-28 · SEO y limpieza

- Mapa del sitio con los juegos 90–93, los libros y las actividades publicadas; título y descripción propios por libro.
- Se borran reglas y hojas CSS sin uso.
- Títulos sin guiones, sin contadores a cero, plantillas de DEVAI legibles y un solo icono en el alta docente.

## 2026-12-28 · Música sin cortes

- Code y la portada de Centros se abren dentro de la web principal, con un solo reproductor: la canción no se para.
- `/edu` pasa a `X-Frame-Options: SAMEORIGIN` y `frame-ancestors 'self'` (solo la propia web puede enmarcarla).
- Arreglados los iconos de los retos de Code, que se veían como manchas tras engrosar los trazos.

## 2026-12-28 · Música entre secciones

- La música sigue también en Centros (con su botón de sonido) y vuelve antes al cambiar de página.

## 2026-12-28 · Cambios de página más fluidos

- Barra inferior idéntica en Inicio, Code y Centros; no se mueve en la transición.
- Estilos y scripts con caché en el navegador (`vercel.json`) y secciones del menú precargadas.
- Iconos con el mismo relleno en todas las páginas.

## 2026-12-26 · Iconos y app 26.12.2

- Iconos con trazo más grueso en web y app.
- App 26.12.2 (261205): juegos de Mi Letra Mola, su libro en la Biblioteca y las miniaturas nuevas.

## 2026-12-26 · Miniaturas y tarjetas

- Las miniaturas de los juegos de la Biblioteca llevan el color y la roseta de su cuadernillo (`tools/miniaturas-libros.py`).
- Tarjetas con franja de color, imagen entera y títulos sin palabras cortadas.

## 2026-12-26 · Juegos de caligrafía

- Cuatro juegos nuevos en web y app, sacados del cuadernillo «Mi Letra Mola»: Rectas y bucles, Traza palabras, Escribe el nombre y Ordena la frase.
- «Mi Letra Mola» aparece en la Biblioteca (web y app) con sus seis juegos.
- El abecedario en castellano incluye la Ñ. La M y la N se trazan de arriba abajo, en tres trazos.

## 2026-12-26 · Infantil dentro de la app

- Los 89 juegos de 3 a 5 años, sin conexión, con lista, barra y marcador nativos (el motor es el de la web, empaquetado al compilar).
- Cada perfil elige Infantil o Primaria y su edad; el inicio y los catálogos ponen primero lo de su nivel.
- Web: la gelatina volvía a salir en blanco por un color mal escrito.

## 2026-12-26 · Mejor para buscadores

- Descripción, dirección canónica, tarjeta para redes y ruta de navegación en las páginas públicas que no las tenían.
- Paneles y páginas de trabajo marcados para no aparecer en buscadores; mapa del sitio al día y sin la página de Navidad (que no se indexa).

## 2026-12-26 · Iconos nuevos en la web

- Los 115 iconos pasan a Phosphor Icons en duotono (licencia MIT incluida), con los mismos nombres. Se regeneran con `tools/iconos.mjs`.

## 2026-12-26 · Code y Centros con el mismo estilo

- Code, Centros, Studio y DEVAI usan `css/pj.css` y respetan las mayúsculas y la letra grande como el resto.
- El modo oscuro del inicio llega a todas esas páginas (se genera con `tools/oscuro.py`): sin tarjetas blancas ni títulos invisibles.
- Corregida la letra de los títulos del portal de centros (ruta de fuente rota).

## 2026-12-26 · Una sola hoja de estilos (primera tanda)

- `css/pj.css` sustituye a todas las hojas en las 11 páginas de contenido: legales, calidad, 404, información y familias/docentes.
- Información y Familias usan la cabecera y el pie comunes.
- La música ya no se vuelve a descargar ni empieza de cero al cambiar de página.

## 2026-12-26 · El menor entra desde la app

- Pantalla propia de Placeta Junior (DIP y contraseña) dentro de la app: el menor no pasa por PlacetaID. En un aparato nuevo confirma su persona adulta. PlacetaID solo lo abre el adulto.

## 2026-12-26 · Entrada directa

- El botón de menores abre Placeta Junior en PlacetaID y el de adultos abre PlacetaID, sin pantalla para elegir.

## 2026-12-26 · Placetas más fáciles

- El envío son tres pasos (a quién, cuántas, confirmar) y las monedas se tocan para sumar. Se puede empezar tocando la cara de un amigo.

## 2026-12-26 · Comprar y ganar Placetas

- App: las actividades de pago se compran con Pz (con aprobación del tutor por encima del límite) y completar una con premio lo abona una vez.
- Web: deja de prometer Pz al guardar; se ganan en la app.

## 2026-12-26 · La marca en la app

- Logotipo a color, más grande, en cabeceras, bienvenida, perfiles e icono; cinta con los colores de la marca.

## 26.12.1 · App Android

- Primera versión para Google Play: apunta a Android 16 (API 36), juegos nativos traducidos y `tools/firmar-app.mjs` para firmar el paquete sin que la clave salga del ordenador.

## 2026-12-26 · Términos y privacidad de la app

- `/terminos` y `/privacidad` cubren ya la app para Android además de la web, incluida la petición de baja de cuenta.

## 2026-12-25 · Vigilante de Supabase

- Tarea programada que reinicia la base de datos si deja de responder y avisa con una incidencia (`docs/VIGILANTE.md`).

## 2026-12-25 · Caída de los ajustes de contenido

- Los listados ya no leen las miniaturas en base64: usan la columna `miniatura_idiomas` (migración `0007`); cada imagen se sigue pidiendo aparte cuando hace falta.
- El límite de consulta del servidor (`service_role`) pasa de 8 a 15 s.

## 2026-12-25 · App Android (en desarrollo)

- Acceso con PlacetaID y alta Junior confirmada por el tutor (`/api/app/*`, cerrado hasta configurarlo).
- Primera app en `android/`, con intro animada, inicio, actividades, biblioteca tipo estantería y perfil con foto y color.
- PlacetaID se abre dentro de la app.
- Varios hijos: se dan de alta seguidos con la misma sesión del tutor, que no se guarda al cerrar la app; cada hermano tiene su perfil.
- Las diapositivas de la web (carousel.json) también en la pantalla de entrada; se actualizan al volver a la app.
- Ajustes de lectura: mayúsculas o minúsculas e idioma (castellano, catalán, euskera e inglés), también en las actividades. Las traducciones están sin revisar por una persona nativa.
- La primera vez se pregunta el idioma; la configuración completa, por pasos, está en «Yo» y en la entrada.
- Dispositivo compartido: perfil por hermano (animal, letras e idioma); el tutor elige las letras al añadirlo. Para las placetas cada uno entra con su contraseña.
- Enviar placetas con monedas y billetes: se tocan o se arrastran a la hucha del amigo.
- `tools/activar-app.mjs`: configura la app en producción sin mostrar claves.
- Altas inmediatas; el control parental se lleva en PlacetaID, sección «Familia».
- Roseta del grupo (la de public/img/roseta.png), dibujos propios, pantallas de error y avisos discretos.
- Placetas para cuentas Junior: saldo, movimientos, amigos que aprueba el tutor y envíos. Las normas las aplica PlacetaONE.
- La comprobación automática vuelve a descargar el código.
- App: descarga las miniaturas publicadas en la web (no crea ninguna), música y sonidos de la web, con botones para quitarlos.
- App: las actividades se juegan de forma nativa (preguntas, sopa de letras, tangram, hundir la flota, mapa, tienda, reloj y demás), sin página web. Code y la biblioteca siguen en la web.
- App: mapas de colores con zoom, pistas y países pequeños fáciles de tocar; esquemas como tarjetas grandes que se abren al tocar; recta numérica con chincheta.
- `play/`: textos, icono, cabecera y capturas para Google Play en cuatro idiomas, y borradores de formularios, privacidad y borrado de cuenta.

## 2026-12-25 · Biblioteca como una sección más

- En Inicio y en Actividades va siempre al final, con el mismo encabezado y deslizable en horizontal.

## 2026-12-24 · Colores planos

- Estilo plano en toda la web: sin botones con relieve ni fondos sombreados.
- Colores al tono del logotipo (morado, rosa, verde y amarillo).

## 2026-12-24 · Biblioteca por libros y catálogo por asignaturas

- Cada cuadernillo tiene su página, con sus colores y sus juegos.
- La ficha enseña actividades parecidas con su portada.
- Al abrir una actividad por primera vez el idioma se pregunta una sola vez.
- El título de las portadas automáticas ya no pisa el logo.
- El catálogo se ve por asignaturas cuando no se busca ni se filtra.
- En /edu/contenidos se pueden publicar todas las miniaturas pendientes a la vez.

## 2026-12-24 · Detalles de la web

- Miniatura del theremin (se veía en blanco).
- Títulos y datos que se cortaban en pantallas estrechas; botón de la ficha PDF recortado en móvil.
- «1 actividad» en singular.

## 2026-12-24 · Conexión del MCP en /edu/contenidos

- Cada administrador crea y anula su clave del MCP desde el panel (30 días). Ya no hace falta configurar `MCP_TOKEN`.

## 2026-12-24 · Miniaturas: margen, letras y retoque

- Más margen alrededor del contenido.
- Controles de tamaño para título, segundo renglón, subtítulo y asignatura.
- Luz, sombras, contraste, color, calidez y tinte de la foto de Candela, con ajustes rápidos.

## 2026-12-24 · Placeta Junior MCP

- Servidor MCP en `/api/mcp` (desactivado sin `MCP_TOKEN`) para consultar y editar el catálogo y preparar miniaturas. Ver `docs/MCP.md`.
- `/edu/contenidos` muestra las miniaturas preparadas para revisarlas y publicarlas.

## 2026-12-24 · Miniaturas como las portadas

- El editor de miniaturas tiene las composiciones «Portada», «Lupa», «Diagonal», «Marco» y «Clásico», con paletas por asignatura sacadas de los colores del logo.
- La composición usa zonas fijas (título, subtítulo, tres tarjetas, Candela y edad) para que nada se pise; la foto de fondo ocupa la parte derecha.
- Buscador de imágenes CC0 y de dominio público (Openverse) a través de `/api/imagenes`; el navegador no contacta con terceros.

## 2026-12-24 · Catalán

- Los textos en valenciano/catalán pasan a catalán estándar y el idioma se llama «Català».
- La biblioteca (nombres de los juegos, títulos, descripciones y aviso de compra) tiene traducción revisada a catalán, euskera e inglés.

## 2026-12-24 · Traducción automática y dibujos

- Al jugar en otro idioma ya no se traducen los nombres internos de los dibujos, que dejaban los patrones con palabras en lugar de imágenes, ni los colores del cuadernillo.

## 2026-12-24 · Biblioteca en una sola página

- Cada cuadernillo es una tarjeta con su portada y sus juegos con un dibujo grande y un botón «Jugar», pensadas para Infantil.
- Sin estantería ni páginas por cuadernillo: portadas reales y sus juegos en `/biblioteca`.

## 2026-12-24 · Biblioteca en estantería

- Los cuadernillos se muestran como libros en una estantería y sus juegos como el índice del libro.
- Las miniaturas de las actividades siguen el estilo de las portadas y nombran su cuadernillo.
- Los datos se piden mientras corre la intro, que se quita cuando la portada ya está lista.

## 2026-12-24 · Biblioteca de cuadernillos y entrada con el logo

- Nueva sección `/biblioteca` con «Lógica y patrones» de 3, 4 y 5 años: 12 actividades del catálogo, con los colores del cuadernillo, miniaturas sin texto y aviso de compra (próximamente) en lugar de PDF.
- Tipos nuevos: `series_dibujos`, `intruso`, `parejas` (iguales o contar), `cuadricula` y `laberinto`, disponibles en Studio y DEVAI.
- Al entrar en la web se ve el logo mientras cargan los datos (una vez por visita).
- La vista previa de Studio carga también los tipos de Lengua, que faltaban.

## 2026-12-24 · Sin página «Lengua para jugar»

- Letras, sílabas, frases y lectura son solo tipos de actividad: se quitan la sección de la portada y la página `/lengua`, que ahora redirige a `/actividades`.

## 2026-12-24 · Misma cabecera y música en toda la web

- `/lengua` usa la cabecera y la barra inferior de toda la web (idioma, sonido y accesibilidad).
- La Villa de Navidad tiene la barra inferior y la música del resto de la web.

## 2026-12-24 · Cargas y editor de miniaturas

- Una sola pantalla de carga al abrir una actividad, sin salto entre la web y el juego; los dibujos se descargan antes de llegar a su pantalla.
- Miniaturas: los dibujos propios son pegatinas con buscador; edad de un toque en una medalla con la unidad en cada idioma; duplicar, voltear, centrar y guía de centrado al arrastrar.

## 2026-12-24 · Acabado común del reproductor

- Mismo fondo, enunciado, botones y respuestas en todos los tipos (`public/css/player-premium.css`).
- Sin parpadeos al tocar: la misma pantalla ya no repite animaciones ni pierde el desplazamiento.
- «Continuar» queda discreto mientras no se ha respondido.
- Una actividad sin ejercicios ya no muestra «¡Lo has conseguido!»; `construir_frase` y `verdadero_falso` se juegan con los motores nuevos.

## 2026-12-24 · Tipos de Lengua y dibujos

- Cuatro tipos de actividad nuevos o rehechos: `letras`, `silabas` (contar, separar, ordenar; sigue leyendo el formato antiguo), `frases` y `lectura`, disponibles en Studio y DEVAI.
- 135 dibujos propios coloreados en `public/img/dibujos/`, usados en lugar de emojis en las actividades de Lengua.

## 2026-12-24 · Lengua para jugar

- Nueva sección `/lengua` (sin cuenta), a partir del material físico: Letras (explorar, vocales, con qué empieza, abecedario), Sílabas (contar, separar, ordenar), Frases (ordenar, copiar, escribir) y Lectura (6 cuentos con preguntas).
- Las cuatro tarjetas aparecen en la portada. Contenidos en `public/js/lengua-datos.js` (castellano).

## Rosetas en el inicio y títulos en Fredoka

- La roseta del Grupo de La Placeta enmarca los iconos de las puertas y de las filas del inicio. El carrusel de la portada se mantiene.
- Filas del inicio con títulos más grandes y tarjetas más amplias.
- Títulos del reproductor en Fredoka; la letra manuscrita queda para las actividades de escritura.
- Caché del service worker `v42`.

## Felices fiestas y Feliz 2027 en la portada

- Felices fiestas: primera hasta el 31 de diciembre; tercera del 1 al 10 de enero.
- Feliz 2027: primera del 1 al 10 de enero.
- El fondo de la cabecera y el botón Actividades toman el color de la diapositiva visible (campo `color`); la barra superior no cambia.
- Desde el 11 de enero las dos se quitan solas (campo `calendario` en `carousel.json`).

## Miniaturas en alta calidad

- Se guardan a 1920×1080 (antes 960×540), con la compresión ajustada a los límites del servidor; en Safari se guardan en JPEG.

## Editor de miniaturas

- Tres pasos, miniatura siempre visible (también en móvil), deshacer, tamaño arrastrando, flechas del teclado y descarga PNG.

## Code sin corte y móvil

- Code usa la misma cabecera de sección, fondo y ancho que Actividades, y el paso entre páginas es suave.
- Móvil (320–390 px): misión de los retos entera, DEVAI sin desbordes, buscador de código ajustado.
- `/familias` e `/info` bajan a su sección.

## Fichas para imprimir rediseñadas

- Cada ejercicio en una tarjeta que no se parte, con la roseta, Candela y sitio para responder.
- Arreglado: en minúsculas ya no se pierden las mayúsculas de los nombres propios; el cálculo mental vuelve a salir; el pie ya no cae en una hoja aparte.

## Fichas de actividad y de juego

- `/actividad/ID` y `/juego/N` son la ficha; `/actividad/ID/jugar` y `/juego/N/jugar` abren el juego. Las direcciones antiguas siguen funcionando.
- Selector de unidades en tarjetas con progreso.
- Ficha de actividad a color, con actividades relacionadas; ficha nueva para cada juego.

## Direcciones limpias

- La web usa direcciones propias: `/actividades`, `/actividad/ID`, `/juegos`, `/juego/N`, `/familias`, `/info` y `/para-centros`. Los enlaces antiguos `#/…`, `?jugar=` y las entradas de las apps siguen funcionando.
- El número de cada juego está fijado en `public/js/juegos-ids.js`: los juegos nuevos se añaden al final.
- Cada sección, actividad y juego entrega su propio título, descripción e imagen a buscadores y redes (`api/pagina.js`). Los datos de juegos y misiones están en `lib/seo/paginas.json`.
- Enlace canónico por vista y sitemap con las secciones y los juegos.

## Juegos, responsive, marca y SEO

- Juegos: paso fijo a 60 por segundo (antes iban al doble en pantallas de 120 Hz), lienzos limitados a densidad 2, sonido en pausa con la pestaña oculta, ligera variación en los clics y vibración corta al acertar.
- Tarjetas y botones con la misma respuesta al pasar, pulsar y enfocar con teclado.
- Cabecera sin saltos de línea, barra inferior sin textos cortados, 404 a todo el ancho, título de la Villa en móvil y acceso a la Villa reducido al icono en móvil.
- SEO y marca: título de portada estable y descripción por vista, datos estructurados `WebSite`, Open Graph completo, `site.webmanifest`, iconos, `theme-color` y sitemap sin direcciones que redirigen.

## Actividades de Nadal con premio
- Actividades de Nadal ocultas tras el Mercat de Nadal (`ACTIVO` en `js/pj-nadal.js`).
- Actividades de Nadal reactivadas para el Mercat de Nadal de Sant Salvador (12 y 13 de diciembre, 10-13 h); mismos adornos y mismo stock.
- Aviso en ventana al entrar (apagado con `AVISO_ACTIVO` en `js/pj-nadal.js`), en mayúsculas y con 3 pasos sencillos (ES/CA), hasta el 6 de enero de 2027.
- Adornos con la foto real de cada premio en intro, vale, miniaturas y administración.
- Tres actividades de Primaria (contar, sumar, receta) en la biblioteca, destacadas en la portada hasta el 6 de enero de 2027.
- Premios con stock: la unidad se reserva al empezar, se convierte en vale al ganar y se marca como entregada en el puesto.
- `/edu/contenidos` → «Premios Nadal»: contadores de stock restante con ±1/5/10 y «Fijar lo que queda» (función `pj_premio_ajustar`, con bloqueo de fila), activar el reparto y entregar vales. Requiere ejecutar `supabase/migrations/0006_pj_premios.sql`.

## Placeta Junior IO 3.0.5 (Android)
- targetSdk 36 (requisito de Google Play).

## Placeta Junior IO 3.0.4 (Android)
- Paquete `org.laplaceta.juniorio` (app nueva en Google Admin) y limitada a ChromeOS (`org.chromium.arc`). Se publica también el bundle `PlacetaJuniorIO.aab`.

## Placeta Junior IO 3.0.3
- El código de centro también se guarda en los ficheros del programa.
- Code con la misma marca que el resto; nuevo icono de inicio.
- Mis Diapos: botón «Página nueva» con diseños de página, textos sin emoticonos y transiciones.

## Placeta Junior IO 3.0.2
- El código de centro se recuerda fuera de los datos del programa: si el vínculo se pierde (apagón, actualización, datos dañados) el equipo se vuelve a vincular solo. Solo se olvida al desvincularlo desde el panel.
- Los ficheros se fuerzan a disco antes de renombrarse.
- Emoticonos sustituidos por iconos; pantallas de carga con reintento, transiciones y nuevo aspecto de Code.

## Placeta Junior IO 3.0.1
- Interfaz adaptable (pantallas cuadradas, pequeñas o con zoom) y juegos de infantil más pequeños.
- La web interior usa el idioma del programa sin preguntarlo; las actividades se abren directamente en el reproductor.

## Aprobación de centros desde Contenidos
- `/edu/contenidos` incluye «Aprobar centros». Las cuentas de `ADMIN_USER` pasan a ser revisoras (se añaden a `PJ27_rsp_usuarios` al entrar).

## Panel de centros para Placeta Junior IO
- Bloqueo automático de equipos cuyo programa no coincide con las huellas de `public/descargas/integridad.json` (vacío = desactivado).
- Presentaciones del alumnado guardadas en el centro (opción desactivada por defecto), cifradas, en la tabla `pj_io_trabajos` (migración `0005`). Se borran al eliminar la cuenta.
- Panel del centro: cambiar el nombre de cada equipo; el equipo lo recibe en su política. La versión instalada ya se veía en la lista.
- El nombre por defecto del navegador pasa a ser «Internet».
- El centro puede bloquear o desbloquear equipos (uno o todos) con motivo y fecha. Si se publican condiciones nuevas y el centro no las acepta en 15 días, sus equipos se bloquean.
- Límites de peticiones en la API de dispositivos, lista de IPs vetadas (`PJ_IPS_BLOQUEADAS`) y menos escrituras al consultar la política.
- El hash del programa se comprueba en cada petición firmada.
- Al volver a vincular un equipo bloqueado se mantiene el bloqueo.
- API de dispositivos: peticiones firmadas con el secreto del equipo y nueva ruta `/api/dispositivo/catalogo`.
- Nueva sección `io` en la política de equipos: perfiles (usuario local, por grupo o por alumno), etapa de cada grupo, programas del escritorio, juegos y actividades visibles y páginas https permitidas. No requiere migración de base de datos.
- Instaladores de Windows (por usuario y por equipo) y APK publicados en `public/descargas/`.
- Panel del centro: botones de descarga del programa; «Actualizar» solo en equipos Windows (Chromebook, por Google Play).

## Tipografía, traducciones de Code e Inicio

- Code en móvil: la pista de la misión y los pasos 1-2-3 vuelven a verse mientras el programa está vacío (antes el CSS los ocultaba siempre en pantallas estrechas).

- Texto de todo el sitio en Plus Jakarta Sans (antes Outfit en partes de la web). `fuentes.css` la declara para cualquier página.
- Aviso de hora de dormir con las fuentes de marca.
- Code: portada, información y reto traducidos al catalán, euskera e inglés, sin cambiar el idioma elegido.
- Inicio: «Lo más popular» es la primera fila, después recientes y una fila por asignatura. Quitadas la fila de Misiones de Candela y la campaña de Navidad del centro.
- Barra inferior móvil más baja; Centros atenuado.
- Actividades y Juegos: contenido más ancho y tarjetas de 240 px mínimo.
- Centros y Education: barra inferior compartida más baja (44 px por botón) y menos espacio bajo el contenido, como en Inicio.
- Móvil: Actividades y Juegos vuelven a dos columnas; las tarjetas de las filas de Inicio son más pequeñas.
- Móvil: los puntos de la diapositiva de Inicio ya no se ven enormes (el área de toque se mantiene).
- Education: registro con tarjetas de la misma altura y título legible; la píldora de la cabecera pasa a «Entrar como centro», distinta de «Centros» en la barra inferior.
- Code: el contador de misiones («Misiones 0/5», «Misión 1 de 5») y el mensaje final se traducen.
- Móvil: el botón flotante de la Villa de Navidad es más pequeño y no tapa tarjetas.

## Saltar y estrellas

- Actividades de escribir: al pulsar «No lo sé», el botón tras la retroalimentación dice «Saltar» (no «Continuar»). Textos en es, ca, en y eu.
- Pantalla final: sin ningún intento (0 correctos y 0 incorrectos) no hay estrellas. Antes salían 3.

## Horario, cabecera de centros y paleta de Code

- Aviso de hora de dormir: entre las 22:00 y las 7:00 aparece una vez por sesión con el botón «Continuar igualmente». Espera a que se cierre la bienvenida (`js/pj-horario.js`).
- Centros y administración: en móvil la cabecera cabe en una fila y las pestañas se desplazan, con áreas táctiles de 44 px (`css/pj-system.css`).
- Code, «Variables y datos»: explicación paso a paso de qué es una variable, bajo los bloques.
- Code, móvil: las categorías quedan fijas en una fila que se desplaza y los bloques se desplazan dentro de su zona. Corregido que el foco de una pestaña arrastrara la paleta fuera de la pantalla.

## Code: móvil más usable para niños

- En el editor de retos, en móvil, la paleta de bloques se desplaza y deja hueco al botón de accesibilidad: el último bloque ya se puede tocar.
- En móvil, la etiqueta «¡Este!» ya no tapa el nombre del bloque; el contorno amarillo se mantiene.
- Escritorio sin cambios (capturas idénticas).

## Nuevo inicio y catálogo

- Inicio compacto: diapositivas con Candela, «¿A qué jugamos hoy?» y tres botones grandes (Actividades, Juegos, Code). Debajo, «Sigue jugando» (lo último jugado en este dispositivo), «Misiones de Candela» y «Más actividades», sin repetir tarjetas.
- Una sola banda para docentes y centros (código y opciones para centros), en lugar de dos.
- `#/actividades` es ahora un catálogo propio: buscador sin tildes ni mayúsculas, edades, asignaturas con icono, «¡Sorpréndeme!», contador y estado vacío con «Quitar filtros». La edad elegida se recuerda.
- Las tarjetas ya no desbordan en móvil. Estilos en `css/pj-inicio.css`. Textos en castellano, catalán, inglés y euskera.

## Limpieza y navegación rápida

- Eliminados 5 archivos sin uso (`colecciones.css`, `pictogramas.js`, `gdlp-intro.png`, `ICONO CUADRADO.jpg`, `bannerpj.jpg`).
- Eliminadas ~1.030 reglas CSS de clases que ya no existen (-168 KB de CSS). Herramienta: `tools/css-muerto.cjs`. Capturas de 32 páginas en escritorio y móvil sin cambios.
- Saltos entre páginas: transición suave (`@view-transition`, desactivada con movimiento reducido) y precarga del enlace al acercar el dedo o el ratón (`js/pj-rapido.js`, solo prefetch, respeta el ahorro de datos).

## Studio y traducciones

- Studio: el menú de pestañas ya no se muestra en móvil sin sesión autorizada.
- `/api/traducir`: tiempo máximo por proveedor, textos repetidos traducidos una vez y límite por IP. Informe en `docs/audits/2026-12-03-edu-analisis.md`.

## Unificación de CSS en jugar

- `jugar.html` carga un solo `css/jugar.bundle.css` (23 hojas unidas en el mismo orden, sin cambiar reglas) en lugar de 23 peticiones. Se genera con `node tools/bundle-css.cjs`; una prueba avisa si queda desactualizado. Capturas antes/después idénticas.

## Fase 2 y 3: calidad y limpieza

- Nueva prueba `tests/calidad.test.cjs`: comprueba la sintaxis de todo el JS propio y que las páginas no enlazan CSS/JS/imágenes locales inexistentes.
- `vercel.json`: Cache-Control para `/fonts` (30 días) y `/img`, `/sounds` (7 días).
- CI también se ejecuta al subir a `master`.
- Code: eliminadas de `bloques.css` las reglas heredadas `rt-fijo` (comprobado con capturas idénticas en 5 tamaños).

## [Sin publicar] - 6.0.0
### Tangram en PDF (3 de diciembre)
- Las fichas de tangram en PDF eran todas iguales (siempre el mismo pez). Ahora cada actividad saca figuras distintas de una biblioteca de 24 siluetas hechas con las siete piezas del juego, y los ejercicios siguen el modo elegido: completar la pieza que falta, contar piezas o reconocer piezas. Las figuras se generan con `tools/generar-tangram.cjs` y la prueba `tests/tangram-figuras.test.cjs` comprueba que no se solapan y que usan las siete piezas.

### Code: columnas y ayuda paso a paso (3 de diciembre)
- El bloque «Columnas» solo existía en la etapa avanzada, así que no aparecía en el taller ni en los retos de peques; ahora está en las dos. La vista previa también dejaba las columnas apiladas en una sola por un límite de 520 px pensado para móviles; ahora solo se apilan por debajo de 340 px.
- Todos los retos con requisitos (menos las evaluaciones) se guían ahora paso a paso y de uno en uno: cada requisito se convierte en un paso con su indicación automática (qué bloque buscar, en qué apartado y dentro de cuál ponerlo), y se abre el siguiente al terminar el anterior. Si el reto no pide el bloque de inicio, se añade primero un paso «Empieza».

### Code: visitas y misiones de Candela (3 de diciembre)
- Los retos web oficiales (WEB-001 a WEB-115) ya suman una visita en la biblioteca de actividades al abrirse (una por pestaña y reto). Es un contador local del navegador, como el de las demás actividades; un contador compartido entre dispositivos necesita un endpoint en el servidor y queda pendiente.
- Misiones de Candela: de 2 misiones y 8 ejercicios a 4 misiones y 19 (primeros pasos, bucles, decisiones, retos finales), con escenarios nuevos y todos los ejercicios comprobados con el motor. Datos y soluciones de referencia en `tools/misiones-candela.cjs` (genera `js/pj-code-oficiales.js`; las soluciones no se publican) y prueba `tests/candela-misiones.test.cjs`.

### Mejoras de interfaz y SEO del portal (3 de diciembre)
- Objetivos táctiles de al menos 44 px en pantallas táctiles (`css/pj-tactil.css`, en todas las páginas menos la portada de Code); en la portada pasan de 47 a 1 por debajo de 40 px.
- `sitemap.xml` con las páginas públicas que faltaban; `canonical`, descripción y Open Graph en las páginas públicas; un `h1` en `jugar.html` y `navidad.html`.
- Textos de WEB-114 y WEB-115 con frases más cortas.
- Caché del service worker v30.
- Evaluación de uso por edades en `docs/audits/2026-12-03-evaluacion-uso-infantil.md` (heurística; falta probar con niñas y niños).

### Code para niñas y niños (2 de diciembre)
- Editor de retos rehecho al estilo Scratch, en una sola pantalla fija sin scroll de página: cabecera con volver, «Misiones» y «¡Terminar!»; tarjeta de misión actual con barra de puntos; bloques por categorías con color; programa en el centro; botón grande «Ver paso a paso» con deshacer, rehacer y sonido; y «Tu página» con «Ver grande». Disposición propia para móvil vertical y horizontal, tablet, pantalla cuadrada y ordenador, con la letra de marca en todos los textos (también en la vista previa vacía). Es una capa nueva (`code/juego.js`, `code/juego.css`) que solo lee lo que ya pinta `reto.js`; no cambia el motor, no recoge datos y no usa recursos externos.
- La portada de Code (`/code`) no se toca.
- Pendiente: probar con niñas y niños reales y en dispositivos reales.
### Code, traducciones y música (29 de noviembre)
- Panel de contenidos: al abrir una actividad ya no se arrastran el título y la descripción de la anterior (parecía que abría otra y al guardar se copiaban).
- Panel de contenidos en móvil: el editor de actividad pasa a capa propia (el editor de miniaturas ya queda encima y se puede tocar), sin desbordes laterales y con botones fijos abajo. Editor de miniaturas táctil: el primer toque solo selecciona y para mover hay que arrastrar lo ya seleccionado, así se puede desplazar sin mover nada sin querer. El editor recibe los títulos de cada idioma. Los cambios se ven antes en la web (caché de 15–30 s).
- Panel de administración de contenidos en `/edu/contenidos` (Google, correo en `ADMIN_USER`): editar títulos, descripciones por idioma, asignatura, edad y miniatura de las actividades publicadas, y eliminarlas o recuperarlas. Las eliminadas salen del catálogo y, por enlace o historial, muestran «Actividad eliminada» con una portada fija por defecto (`img/miniaturas/eliminada.webp`: gris, logo y una X). Nueva migración `0004_pj_contenido_ajustes.sql` y rutas `/api/contenido/*` y `/api/admin/contenido/*`.
- Se retira «Ecosistema en equilibrio» y llegan tres actividades nuevas: «El ciclo del agua» (etapas sobre una escena), «Los planetas» (preguntas y ordenar desde el Sol) y «Dictado» (una voz lee la frase en el idioma de la web y se completan las palabras). Con estudio, DEVAI, ficha PDF y traducción manual.
- Fichas PDF con diseño de marca (cabecera del color de la asignatura, Fredoka One y Plus Jakarta Sans, campos del alumno), código QR propio (`js/pj-qr.js`, sin dependencias) para jugar la actividad en la web, en el idioma de la web y con opción de ahorro de tinta.
- Nueva ventana para sacar el PDF con vista previa y nueva página de detalle de la actividad con botón de ficha para imprimir siempre visible.
- Tres tipos de actividad nuevos (`js/actividades/inventivas.js`): La máquina de reglas (descubrir una regla oculta y predecir), Ecosistema en equilibrio (simular hierba, conejos y zorros) y Mensaje secreto (rueda de cifrado, palabras en el idioma de la web). Disponibles en Studio, DEVAI y fichas PDF (con soluciones para el profesorado y rueda de cifrado recortable).
- Ningún emoticono en la web: cada uno se muestra con un icono propio (también ✓ ✕ ★ y los símbolos de CSS); se quitan de atributos y títulos.
- Traducciones manuales (`js/pj-traducciones.js`, ca/eu/en) de los textos fijos del reproductor, misiones de Candela, retos web y miniaturas; se consultan antes que `/api/traducir`, que queda solo para contenidos de centros y docentes.
- Miniaturas de Code traducidas, con título corto, posiciones fijas y edad abajo a la derecha; portada automática con edad y logo.
- Misiones de Code: los ejercicios se cargan bien (meta, obstáculos y monedas); verde por casilla nueva y rojo por choque o fallo; scroll arreglado y móvil compacto.
- Motor web: Plus Jakarta Sans, Fredoka One y Patrick Hand; iconos de la biblioteca en botones; bloques Icono, Cambiar dibujo, Número al azar, Calcular, Guardar texto y Repetir acciones; retos avanzados de ESO; vista previa en el idioma de la web.
- Música: un solo reproductor, silencio común en toda la web y cinco canciones nuevas.
### Centros, aulas y actividades (revisión de noviembre)
- Nuevas actividades: Laboratorio musical (repetir melodía, nota, agudo o grave, instrumentos, taller de ritmos y componer, con sonidos sintetizados), Conecta las sílabas, Cartas de mates (mismo resultado, número → operación, operación → número y parejas; + − × ÷; 1 a 3 cifras), Viste con colores (complementarios, análogos, cálidos, fríos y según el tiempo; tienda, pasarela, carnaval, playa y nieve) y Laboratorio de pintura (mezclar hasta un tono, primarios de un color, primario o secundario). Disponibles en Studio, DEVAI y fichas PDF.
- Música de fondo más variada según la asignatura (Lengua, Plástica y Música tienen la suya; el resto alterna entre varias canciones).
- Traducción automática sin depender del navegador: si el navegador no trae traductor, las actividades se traducen con `/api/traducir` (servidor compatible con LibreTranslate mediante `TRADUCTOR_URL`/`TRADUCTOR_CLAVE`, o el servicio público MyMemory por defecto; `TRADUCTOR_EMAIL` opcional). Solo se envían textos de actividades, nunca datos del alumnado.
- La traducción automática se hace entera al abrir la actividad (todo su contenido y todas sus pantallas, en una pantalla de carga «Traduciendo…»), así ninguna pantalla aparece en castellano al avanzar.
- Nueva actividad «El calendario»: qué día será dentro de unos días (o fue hace unos días), señalar fechas, qué día de la semana es y fechas cortas y largas, con tres niveles. En Studio, DEVAI y fichas PDF.
- Editor de miniaturas de marca en Studio y DEVAI: plantilla fija (logo, asignatura, subtítulo, título y edad) con el color de la asignatura, Candela en cinco poses, fondos, pegatinas propias e imágenes subidas con declaración de derechos obligatoria y enlaces a bancos de imágenes libres. Traduce los textos y crea la miniatura en castellano, valenciano, inglés y euskera; cada idioma se revisa antes de enviarla. Se envía a RSP con la actividad en el campo `miniaturas` (y el diseño en `contenido.__miniaturaDiseno`).
- Juegos: tres juegos nuevos en «Piensa y juega»: Suma de frutas (sumas con dibujos que van subiendo de nivel), Caza la letra (burbujas con letras) y ¿Qué falta? (memoria y atención). Miniaturas regeneradas jugando de verdad para los juegos cuya tarjeta salía vacía (pompas, globo volador, torre de helados, serpiente, día y noche, cometa, cohetes, luciérnagas). La racha de aciertos ya no usa emoji.
- Actividades de Placeta Junior Code sin portada: miniatura automática de marca con la vista previa del primer reto (tablero con Candela, monedas, estrella y el camino que hay que seguir, recortado a la zona del reto), con las tipografías de marca, el nivel (inicial, intermedio o avanzado) y la edad, en las tarjetas y en la página de detalle.
- Página de detalle de actividad: vuelve a poder desplazarse (una regla bloqueaba el scroll), iconos visibles, autoría real (centro o docente), sin la línea «Actividad publicada» cuando no hay fecha, dificultad escrita bien, etiqueta de asignatura ajustada, textos más legibles y títulos que respetan mayúsculas/minúsculas. La carátula generada ya no choca con el círculo de la esquina.
- DEVAI rediseñado: galería de plantillas por pestañas (Lengua; Números y cálculo; Medida, tiempo y dinero; Formas y lógica; Arte y música; Juegos matemáticos) con buscador y tarjetas con icono; paso 2 a todo el ancho con pestañas «Respuesta de la IA» y «Escribir a mano», editor de código oscuro, datos agrupados (básicos, puntos y precio, miniatura) y barra de acciones siempre visible. Sin emojis en los mensajes.
- Carga más rápida: la música no se descarga hasta el primer toque (antes 1,8 MB al abrir la portada) y los sonidos de los minijuegos de la portada solo se cargan al abrir un minijuego (antes se pedían a servicios externos con cualquier clic). Favicon y logotipos optimizados. La portada pasa de unos 2,5 MB a 0,7 MB.
- Las actividades ya no hacen scroll en ningún tamaño de pantalla (ajuste en varias pasadas con un mínimo algo menor); solo el editor de Code mantiene su zona desplazable.
- Partidas guardadas: solo se retoman si la actividad no ha cambiado desde que se guardaron (antes una actividad editada podía fallar al continuar), y el taller de ritmos tolera partidas antiguas.
- Accesibilidad (revisión WCAG 2 A/AA con axe): etiquetas asociadas en DEVAI, contraste del botón «Publicar», de las cartas, del calendario y de los lugares cerrados de la villa, y roles corregidos en la barra de progreso y en la escena de la villa.
- (Oculto hasta el 1 de diciembre) La Villa de Navidad en `/navidad`: escena con Candela y vecinos, calendario de Adviento con un juego al día (decora el árbol, atrapa los regalos, memoria de Navidad) que da adornos para el árbol propio, Diploma de Adviento (desde 20 días) y carta de Candela (desde el 25 de diciembre, seis modelos al azar). Las descargas con nombre se generan en el dispositivo y el nombre no se guarda. Vista previa: `/navidad?vista=adviento2026` (y `&fecha=AAAA-MM-DD` para simular un día). La portada muestra el acceso solo del 1 de diciembre al 6 de enero. La villa ocupa la pantalla y está viva: vecinos dibujados al estilo de Candela con poses (saludar, saltar, lanzar bolas, patinar, cantar, llevar regalos…), cielo y luces según la hora (mañana, tarde, atardecer y noche) y eventos por día (alumbrado, mercadillo, bolas de nieve, patinaje, muñecos, galletas, villancicos, solsticio, Nochebuena, Navidad, Inocentes, Nochevieja con fuegos, Año Nuevo, cabalgata y Reyes). Al tocar a un personaje, saluda. Casas de madera con chimenea y humo, carámbanos, coronas en las puertas y ventanas con marco; bosque de pinos nevados al fondo, nubes y pájaros de día, plaza con camino, farolas que se encienden al atardecer, trineo y vecinos que pasean por la plaza. Todas las casas están sobre el mismo suelo nevado (la del calendario ya no flota). Los personajes caminan sin cruzarse ni taparse entre ellos ni con el árbol, los puestos, las farolas o el trineo, y se dibujan por profundidad (delante quien está más cerca). La carta se entrega después de ver a Candela escribiéndola en su mesa.
- Las actividades respetan el ajuste de mayúsculas o minúsculas de la web (antes las preguntas salían siempre en mayúsculas).
- Calendario con más margen entre la pregunta, el calendario y las respuestas.
- Miniaturas: botón «Imagen de fondo propia» y corregida la casilla de derechos, que se desmarcaba sola e impedía subir imágenes.
- Taller de ritmos libre: los niños crean su propio ritmo (tempo lento, normal o rápido, bucle y borrar) en lugar de copiar uno.
- Viste con colores: ya no se dice que el complementario es «el de enfrente»; el alumnado tiene que razonarlo.
- Nueva asignatura «Arte y música» (portada, Studio y DEVAI) que agrupa Plástica y Música.
- Las actividades nuevas actualizan solo lo que cambia al tocar un botón: sin microcortes ni animaciones que se reinician.
- La traducción automática usa la pantalla de carga de marca con el aviso «Estamos traduciendo la actividad…».
- Ventana de «¿Quieres salir?» rediseñada y traducida al idioma de la web (botón principal: seguir jugando).
- Música: una sola canción a la vez en toda la pestaña (la portada y el juego ya no suenan a la vez) y se baja el volumen en el laboratorio musical.
- Studio con galería de 18 plantillas completas tipo Canva (filtros por asignatura, búsqueda, «Ver cómo queda»). Abre directamente en la galería.
- Idioma con banderas en todos los menús; euskera añadido en la portada.
- Traducción automática de actividades sin traducción revisada, con el traductor del navegador o, si no existe, el del servidor, y aviso visible. Explicado en Términos (apartado 5 bis).
- Nueva página pública `/calidad` (Calidad y seguridad), enlazada en el pie y en los textos legales.
- Accesibilidad: botón dentro del menú (cabecera y barra del juego), panel grande en cuadrícula, «Letra grande» que agranda de verdad, alto contraste real, «Leer» solo lee el contenido y las preferencias ya no se pierden al recargar.
- Avatares con el estilo de Candela para las cuentas del alumnado (apps de escritorio y con cuenta): 8 peinados, 7 colores de pelo, 6 tonos de piel, 8 colores de ropa y 4 complementos; uno unisex por defecto. Se editan en el panel del centro. El servidor guarda un código corto validado (`p1h0c0r0x0`); las cuentas antiguas pasan al avatar por defecto. En la web pública no se muestra (sin cuentas): la página queda reservada en `docs/reservado/`.
- Sumas y restas en vertical paso a paso, como en el cuaderno: columna iluminada, el niño escribe lo que suma la columna y ve cómo «me llevo una»; en la resta primero decide «¿puedes quitar…?» y, si no, el de arriba pasa a ser 1x y la llevada se suma abajo (método de los colegios españoles). Papel cuadriculado y letra de cuaderno. Termina como acierto si se corrige con menos de 3 errores.
- Juegos matemáticos con escena propia: Candela conduce un coche dibujado hacia la meta a cuadros, platillos volantes con extraterrestres, héroe (avatar) contra monstruo con vidas, barras de fracción, puerta del escape room, libreta de pistas y plano de arquitecto. Opciones grandes en dos columnas.
- Trazo: comprueba de verdad que se repasa la letra (cobertura y salida), con botón para borrar. Retos de eficiencia con pasos como bloques de colores. Ordenar y relacionar con tarjetas grandes. Ábaco de madera con cuentas de colores y el valor de cada varilla. Botones «Atrás» y «Continuar» con flecha.
- Cinemáticas de entrada en la carrera (semáforo y Candela arrancando) y en la invasión (platillos que bajan y alerta); se pueden saltar y respetan «reducir movimiento».
- Los minijuegos son ejercicios: al terminar muestran el aviso de acierto o fallo y pasan al siguiente, sin pantalla de partida terminada.
- Pizzería de fracciones con pizza dibujada por porciones y cliente con avatar aleatorio y bocadillo; la tienda con ticket de caja, pantalla de caja registradora y teclado numérico propio; en móvil cabe sin desplazarse.
- Sin emoticonos en la web: se sustituyen en pantalla por iconos propios (89 iconos).
- Juego de iconos propio (`js/pj-iconos.js`, 74 iconos con el mismo trazo y relleno) usado en menús, reproductor, música, sonido, accesibilidad, panel de centros, Studio y portada. Puntos verdes y rojos con el mismo círculo macizo en todas partes. Espaciado vertical uniforme dentro de las actividades.
- Móvil: el reproductor aprovecha toda la pantalla (sin huecos ni contenido cortado) y «Letra grande» agranda solo los textos dentro de las actividades. Iconos con un único estilo (trazo grueso y relleno suave).
- Redondeos y animaciones unificados (botones píldora, tarjetas 22px, diálogos animados).
- Acceso propio de centros en `/edu/acceso`, panel compacto y cuentas del alumnado creadas en la web.
- Actualización remota de equipos Windows: aviso desde el panel; los equipos consultan, comparan versión y descargan el instalador publicado.
- Candela redibujada, cinco mapas y bloque «Repetir» que muestra cada vuelta.
- Fichas en papel para el profesorado, botón «Continuar» grande, selector de unidades y música en Code.
- Sin pantallas de texto automáticas: solo hay texto si lo escribe el autor; los textos seguidos se unen.
- Traducción (valenciano/catalán, euskera, inglés) de acceso, panel de centros, inicio de Centros, alta, Studio, Code, taller y misiones. Pendiente: ayudas largas del editor, algunos retos oficiales y textos legales.
- Studio permite crear 46 tipos de actividad (nuevos: juegos matemáticos, mapas, trazo, teclado, bloques numéricos y secuencia). Botones y menú con más contraste.
- Fichas PDF en blanco y negro tipo «worksheet»: apartados numerados, líneas y recuadros para escribir, válidas para todos los tipos.
- Mismo menú y pie en DEVAI, textos legales, detalle y 404. Ficha del profesorado plegada al final del detalle y fuera de la pantalla de inicio del juego. Detalle más sencillo con botón «Jugar» grande. DEVAI en tres pasos guiados. Animaciones suaves.
- Miniaturas por defecto rediseñadas (color plano por asignatura, icono, título en Fredoka y franja de marca) y márgenes unificados en taller, retos y DEVAI.
- Tipografías servidas desde la web (Fredoka, licencia OFL-1.1), sin Google Fonts. Contraste, foco visible e iconos.
- Rutas `/app/windows/…` y `/app/android/…` para actividades, juegos y Code.
- Cabeceras de seguridad en todo el sitio y filtrado de identificadores de actividad.
- Contacto: junior@laplaceta.org; urgencias a junta@laplaceta.org.
- Corregido: «Detectives matemáticos» salía vacío sin datos. Caché del service worker v28.
### Bloques de programación (editor web y tablero de Candela)
- Iconos propios para todos los bloques y piezas con forma de encaje.
- Editor web: arrastre con ratón y dedo, rehacer, atajos de teclado, «Ver paso a paso», fichas de bloque, panel «Ideas que usas», bloques plegables y efectos al añadir, quitar y cumplir requisitos.
- Tablero: dibujos vectoriales, movimiento animado, bloque en ejecución iluminado, paso a paso, parar, velocidad, ocultar la ruta e ideas de programación.
- Nuevo bloque opcional «Repetir hasta la meta» (solo si el ejercicio lo incluye en `bloques_permitidos`).
- Corregido: «Si moneda» ya no cuenta monedas recogidas; «Si estrella» reconoce la meta del objetivo; los controles del programa se bloquean durante la ejecución; el aviso de programa vacío se traduce.
- Caché del service worker v27.
### Marca, pantallas e idioma
- Colores planos en toda la web (sin degradados) y movimiento suave en tarjetas, botones y menú, respetando «reducir movimiento».
- Editor web y tablero: bloques agrupados en apartados y zona de trabajo ajustada a la pantalla, con barra inferior en móvil.
- Páginas creadas por el alumnado: nuevo aspecto por defecto y aviso cuando están vacías. El fondo «Degradado» pasa a ser «Dos colores».
- Selector de idioma (castellano, valenciano, euskera, inglés) en la cabecera, recordado en todo el sitio. Traduce menús y controles principales.
- Panel de centros reordenado y adaptado a móvil; nombres legibles en la configuración. Corregido el menú móvil partido letra a letra.
- Nuevos sonidos al cambiar de apartado, abrir bloques y equivocarse.

### Centros, Studio, actividades y diseño compacto
- Interfaz más compacta y menú inferior tipo app en móvil. Nueva página 404.
- Primaria: el programa se muestra como piezas encajadas en horizontal. Reproductor más compacto y pantalla final con estrellas.
- Studio: arrastrar y soltar con ratón y dedo, iconos, desplegables en vez de valores escritos y tableros de Code editables en pantalla.
- Panel de centros: pestañas Alumnado (identificadores anónimos, nombres solo en el navegador, CSV, borrado), Actualizaciones (guía manual) y Normativa; estadísticas de progreso.
- API nueva: `GET /api/centros/:org/seguimiento` y `POST /api/centros/:org/progresos/:idAlum/borrar`, solo para administración del centro. Sin migraciones.
- Corregido: la vista previa del Studio fallaba por no cargar los avisos.

### Añadido
- Placeta Junior Code: retos web con requisitos comprobables (conectado, completo, ejecutable, resultado simulado), cinco modalidades y 11 retos oficiales.
- Más de 30 bloques: estilos (letra, tamaño, color, animación, bordes, sombras, fondos de dos colores), columnas, variables, campos, condiciones «Si…», temporizador, sonidos y acciones sobre elementos con nombre.
- Taller libre (`/code/taller`): proyectos propios guardados en el navegador, copia `.json` y descarga de la página como archivo `.html`.
- Al superar un reto: felicitación y progreso guardado en el navegador (sin comprobantes ni cuentas). Los retos de centro se envían al docente solo cuando el alumno lo decide.
- Panel de retos para Placeta Junior Centros (crear con plantillas, duplicar, publicar, resultados por código de clase).
- Cabeceras de seguridad y CSP estricta en `/code`; vista previa aislada que pinta la página como datos (sin HTML).
- CI sin acciones de terceros, Dependabot y documentación de despliegue seguro (`docs/DEPLOYMENT-SECURITY.md`).
- Migración `supabase/migrations/0003_pj_retos.sql` y rutas `/api/code/*` y `/api/centros/:org/retos*`.
- Sistema de diseño único (`pj-system.css`, `pj-shell.js`) para Code y Centros.
- Auditoría DEVAI `docs/audits/2026-11-18-devai.md`, AGENTS.md, SECURITY.md, `.env.example`.
### Eliminado
- Comprobantes de entrega y su verificación (y la clave de firma asociada).
### Cambiado
- Menú del inicio: «Para educación» pasa a «Centros». Caché del service worker v25.
